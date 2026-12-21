import { useCallback, useEffect, useRef, useState } from 'react';
import { LIVE_MAX_RECORDING_SECONDS } from '../config';

export type SegmentRecorderState = 'idle' | 'recording' | 'paused';

export interface SegmentMeta {
  segmentNo: number;
  durationSeconds: number;
  mimeType: string;
  extension: string;
}

export interface UseSegmentRecorderOptions {
  /** Maximum clip length in seconds; defaults to LIVE_MAX_RECORDING_SECONDS. */
  segmentSeconds?: number;
  onSegment: (blob: Blob, meta: SegmentMeta) => void;
  /** Called once when a clip is stopped automatically at the maximum length. */
  onLimitReached?: () => void;
}

const DEFAULT_SEGMENT_SECONDS = LIVE_MAX_RECORDING_SECONDS;

const pickMimeType = (): string => {
  if (typeof MediaRecorder === 'undefined') return '';
  // Keep the proven WebM recording path; downloads are converted to MP4
  // (H.264/AAC) on demand. Browsers without WebM (iOS Safari) use MP4 directly.
  const candidates = [
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9,opus',
    'video/webm',
    'video/mp4',
  ];
  const canCheck = typeof (MediaRecorder as any).isTypeSupported === 'function';
  for (const candidate of candidates) {
    if (!canCheck || MediaRecorder.isTypeSupported(candidate)) {
      return candidate;
    }
  }
  return '';
};

/**
 * Browser-side recorder. Each recording is a fresh MediaRecorder so the
 * produced file is complete and seekable; one clip is capped at
 * LIVE_MAX_RECORDING_SECONDS and stops automatically at the limit.
 */
export function useSegmentRecorder(
  videoTrack: MediaStreamTrack | null | undefined,
  audioTrack: MediaStreamTrack | null | undefined,
  options: UseSegmentRecorderOptions,
) {
  const [state, setState] = useState<SegmentRecorderState>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [segmentNo, setSegmentNo] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const stateRef = useRef<SegmentRecorderState>('idle');
  const videoRef = useRef<MediaStreamTrack | null>(null);
  const audioRef = useRef<MediaStreamTrack | null>(null);
  const optionsRef = useRef(options);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const segmentActiveMsRef = useRef(0);
  const resumedAtRef = useRef<number | null>(null);
  const segmentNumberRef = useRef(0);
  const limitNotifiedRef = useRef(false);
  const stopResolverRef = useRef<(() => void) | null>(null);
  const timerRef = useRef<number | null>(null);
  const beginSegmentRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  useEffect(() => {
    videoRef.current = videoTrack || null;
  }, [videoTrack]);

  useEffect(() => {
    audioRef.current = audioTrack || null;
  }, [audioTrack]);

  const getActiveMs = useCallback((): number => {
    const extra = resumedAtRef.current ? Date.now() - resumedAtRef.current : 0;
    return segmentActiveMsRef.current + Math.max(0, extra);
  }, []);

  const updateState = useCallback((next: SegmentRecorderState) => {
    stateRef.current = next;
    if (mountedRef.current) {
      setState(next);
    }
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    if (timerRef.current !== null) return;
    timerRef.current = window.setInterval(() => {
      if (stateRef.current !== 'recording') return;

      const activeMs = getActiveMs();
      if (mountedRef.current) {
        setElapsedSeconds(Math.floor(activeMs / 1000));
      }

      const maxSeconds = Math.max(
        1,
        optionsRef.current.segmentSeconds || DEFAULT_SEGMENT_SECONDS,
      );
      if (activeMs >= maxSeconds * 1000) {
        const recorder = recorderRef.current;
        if (recorder && recorder.state === 'recording') {
          if (!limitNotifiedRef.current) {
            limitNotifiedRef.current = true;
            try {
              optionsRef.current.onLimitReached?.();
            } catch (callbackError) {
              console.warn('[useSegmentRecorder] Limit callback failed', callbackError);
            }
          }
          try {
            recorder.stop();
          } catch (stopError) {
            console.warn('[useSegmentRecorder] Automatic stop failed', stopError);
          }
        }
      }
    }, 500);
  }, [getActiveMs]);

  const beginSegment = useCallback(() => {
    if (typeof MediaRecorder === 'undefined') {
      throw new Error('MediaRecorder is not supported in this browser');
    }
    if (!videoRef.current) {
      throw new Error('Remote video is not ready yet');
    }

    const tracks: MediaStreamTrack[] = [videoRef.current];
    if (audioRef.current) {
      tracks.push(audioRef.current);
    }
    const stream = new MediaStream(tracks);
    const preferredMime = pickMimeType();

    let recorder: MediaRecorder;
    try {
      recorder = preferredMime
        ? new MediaRecorder(stream, {
            mimeType: preferredMime,
            videoBitsPerSecond: 900000,
            audioBitsPerSecond: 64000,
          })
        : new MediaRecorder(stream);
    } catch (mediaError) {
      throw new Error(
        mediaError instanceof Error ? mediaError.message : 'Unable to start recording',
      );
    }

    chunksRef.current = [];
    segmentActiveMsRef.current = 0;
    resumedAtRef.current = Date.now();
    limitNotifiedRef.current = false;
    segmentNumberRef.current += 1;
    const currentSegment = segmentNumberRef.current;
    if (mountedRef.current) {
      setSegmentNo(currentSegment);
    }

    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data && event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      recorderRef.current = null;
      const totalActiveMs = getActiveMs();
      resumedAtRef.current = null;
      segmentActiveMsRef.current = totalActiveMs;

      const mimeType = recorder.mimeType || preferredMime || 'video/webm';
      const blob = new Blob(chunksRef.current, { type: mimeType });
      const maxSeconds = Math.max(
        1,
        optionsRef.current.segmentSeconds || DEFAULT_SEGMENT_SECONDS,
      );
      const durationSeconds = Math.min(
        maxSeconds,
        Math.max(1, Math.round(totalActiveMs / 1000)),
      );
      const extension = mimeType.includes('mp4') ? 'mp4' : 'webm';

      if (blob.size > 0) {
        try {
          optionsRef.current.onSegment(blob, {
            segmentNo: currentSegment,
            durationSeconds,
            mimeType,
            extension,
          });
        } catch (callbackError) {
          console.warn('[useSegmentRecorder] Segment callback failed', callbackError);
        }
      }

      updateState('idle');
      clearTimer();
      const resolver = stopResolverRef.current;
      stopResolverRef.current = null;
      resolver?.();
    };

    recorder.onerror = (event: any) => {
      console.error('[useSegmentRecorder] Recorder error', event?.error || event);
      if (mountedRef.current) {
        setError('Recording stopped because of a browser error');
      }
      resumedAtRef.current = null;
      updateState('idle');
      clearTimer();
    };

    // 1s timeslice keeps memory bounded; stop() still produces a complete file.
    recorder.start(1000);
    recorderRef.current = recorder;
    updateState('recording');
    startTimer();
  }, [clearTimer, getActiveMs, startTimer, updateState]);

  beginSegmentRef.current = beginSegment;

  const start = useCallback(() => {
    if (stateRef.current !== 'idle') return;
    setError(null);
    setElapsedSeconds(0);
    segmentNumberRef.current = 0;
    try {
      beginSegment();
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : 'Unable to start recording');
      updateState('idle');
      clearTimer();
    }
  }, [beginSegment, clearTimer, updateState]);

  const pause = useCallback(() => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== 'recording') return;
    try {
      segmentActiveMsRef.current = getActiveMs();
      resumedAtRef.current = null;
      recorder.pause();
      updateState('paused');
    } catch (pauseError) {
      console.warn('[useSegmentRecorder] Pause failed', pauseError);
    }
  }, [getActiveMs, updateState]);

  const resume = useCallback(() => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== 'paused') return;
    try {
      recorder.resume();
      resumedAtRef.current = Date.now();
      updateState('recording');
    } catch (resumeError) {
      console.warn('[useSegmentRecorder] Resume failed', resumeError);
    }
  }, [updateState]);

  const stop = useCallback(
    () =>
      new Promise<void>((resolve) => {
        const recorder = recorderRef.current;
        if (!recorder || recorder.state === 'inactive') {
          resumedAtRef.current = null;
          updateState('idle');
          clearTimer();
          resolve();
          return;
        }
        stopResolverRef.current = resolve;
        try {
          recorder.stop();
        } catch (stopError) {
          console.warn('[useSegmentRecorder] Stop failed', stopError);
          stopResolverRef.current = null;
          resumedAtRef.current = null;
          updateState('idle');
          clearTimer();
          resolve();
        }
      }),
    [clearTimer, updateState],
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimer();
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== 'inactive') {
        try {
          recorder.stop();
        } catch {
          // ignore
        }
      }
    };
  }, [clearTimer]);

  return {
    state,
    elapsedSeconds,
    segmentNo,
    error,
    start,
    pause,
    resume,
    stop,
  };
}

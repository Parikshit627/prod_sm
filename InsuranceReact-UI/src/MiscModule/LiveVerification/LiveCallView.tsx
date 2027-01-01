import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Circle,
  Loader2,
  Mic,
  MicOff,
  Minimize2,
  Pause,
  Play,
  PhoneOff,
  Smartphone,
  Video,
  Wifi,
} from 'lucide-react';
import { Room, RoomEvent, Track } from 'livekit-client';
import { toast } from 'sonner';
import { miscLiveVerificationService } from '../services/misc-live-verification-service';
import type { LiveSessionSummary } from '../services/misc-live-verification-service';
import { captureVideoFrame, sha256Hex } from './recording/captureFrame';
import { useAudioMixer } from './recording/useAudioMixer';
import { useSegmentRecorder } from './recording/useSegmentRecorder';
import { useWatermarkedVideoTrack } from './recording/useWatermarkedVideoTrack';
import {
  formatEvidenceDateTime,
  formatOwnerLocationValue,
  normalizeOwnerLocation,
  type OwnerLocation,
} from './recording/evidenceOverlay';
import {
  enqueueAndUploadSegment,
  flushSegmentQueue,
} from './recording/segmentUploadQueue';
import {
  LIVE_MAX_PHOTOS,
  LIVE_MAX_RECORDING_LABEL,
  LIVE_MAX_RECORDING_SECONDS,
  LIVE_OWNER_LOCATION_TOPIC,
  LIVE_VERIFICATION_INSTRUCTIONS,
  statusLabel,
} from './config';
import { AudioLevelMeter } from './AudioLevelMeter';
import './live-call.css';

const formatClock = (seconds: number): string => {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(safeSeconds / 60)).padStart(2, '0')}:${String(
    safeSeconds % 60,
  ).padStart(2, '0')}`;
};

interface LiveCallViewProps {
  session: LiveSessionSummary;
  companyGenId: string;
  companyName?: string;
  surveyorRegId?: number | null;
  onClose: () => void;
  onEnded: () => void;
}

export default function LiveCallView({
  session,
  companyGenId,
  companyName = '',
  surveyorRegId,
  onClose,
  onEnded,
}: LiveCallViewProps) {
  const [connecting, setConnecting] = useState(true);
  const [connected, setConnected] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [remoteVideoTrack, setRemoteVideoTrack] = useState<MediaStreamTrack | null>(null);
  const [remoteAudioTrack, setRemoteAudioTrack] = useState<MediaStreamTrack | null>(null);
  const [localMicTrack, setLocalMicTrack] = useState<MediaStreamTrack | null>(null);
  const [micEnabled, setMicEnabled] = useState(true);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [connectionQuality, setConnectionQuality] = useState('unknown');
  const [callSeconds, setCallSeconds] = useState(0);
  const [photoCount, setPhotoCount] = useState(session.photoCount || 0);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [ending, setEnding] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [ownerLocation, setOwnerLocation] = useState<OwnerLocation | null>(() =>
    normalizeOwnerLocation({
      latitude: session.ownerLatitude ?? undefined,
      longitude: session.ownerLongitude ?? undefined,
      accuracy: session.ownerLocationAccuracy ?? undefined,
      capturedAt: session.ownerLocationDtm ?? undefined,
    }),
  );

  const roomRef = useRef<Room | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const mountedRef = useRef(true);
  const ownerLocationRef = useRef<OwnerLocation | null>(ownerLocation);

  useEffect(() => {
    ownerLocationRef.current = ownerLocation;
  }, [ownerLocation]);

  useEffect(() => {
    const updateOrientation = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    updateOrientation();
    window.addEventListener('resize', updateOrientation);
    window.addEventListener('orientationchange', updateOrientation);
    return () => {
      window.removeEventListener('resize', updateOrientation);
      window.removeEventListener('orientationchange', updateOrientation);
    };
  }, []);

  const userSurveyorLoginId = localStorage.getItem('userName') || '';
  const referenceNo = session.referenceNo || '';

  const mixedAudioTrack = useAudioMixer(remoteAudioTrack, localMicTrack);
  const watermarkedVideoTrack = useWatermarkedVideoTrack(
    remoteVideoRef,
    remoteVideoTrack,
    ownerLocation,
    connected && !!remoteVideoTrack,
  );
  const recordingVideoTrack = watermarkedVideoTrack || remoteVideoTrack;
  const canvasWatermarkSupported =
    typeof document !== 'undefined' &&
    typeof (document.createElement('canvas') as any).captureStream === 'function';
  const recordingReady =
    connected && !!remoteVideoTrack && (!canvasWatermarkSupported || !!watermarkedVideoTrack);

  const logEvent = useCallback(
    (eventType: string, details?: Record<string, unknown>) => {
      miscLiveVerificationService
        .postEvent(session.cattleLiveSessionId, {
          companyGenId,
          userSurveyorLoginId,
          eventType,
          details: details ? JSON.stringify(details) : undefined,
        })
        .catch(() => undefined);
    },
    [companyGenId, session.cattleLiveSessionId, userSurveyorLoginId],
  );

  const handleSegment = useCallback(
    async (blob: Blob, meta: { segmentNo: number; durationSeconds: number; mimeType: string; extension: string }) => {
      if (!referenceNo) {
        toast.error('Claim reference number is missing; cannot upload recording');
        return;
      }
      try {
        const sha256 = await sha256Hex(await blob.arrayBuffer());
        const capturedAt = new Date();
        const location = ownerLocationRef.current;
        const fileName = `live-segment-${session.cattleLiveSessionId}-${meta.segmentNo}-${Date.now()}.${meta.extension}`;
        const queued = await enqueueAndUploadSegment({
          id: `${session.cattleLiveSessionId}-${meta.segmentNo}-${Date.now()}`,
          sessionId: session.cattleLiveSessionId,
          companyGenId,
          referenceNo,
          userSurveyorLoginId,
          blob,
          fileName,
          mimeType: meta.mimeType,
          extension: meta.extension,
          segmentNo: meta.segmentNo,
          durationSeconds: meta.durationSeconds,
          sha256,
          capturedDtm: capturedAt.toISOString(),
          sizeBytes: blob.size,
          createdAt: Date.now(),
          ownerLatitude: location?.latitude ?? null,
          ownerLongitude: location?.longitude ?? null,
          ownerLocationAccuracy: location?.accuracy ?? null,
          ownerLocationDtm: location?.capturedAt || capturedAt.toISOString(),
        });
        if (queued) {
          toast.success(`Recording segment ${meta.segmentNo} saved`);
        } else {
          toast.warning(`Segment ${meta.segmentNo} is saved on this device and will retry`);
        }
      } catch (error) {
        console.error('[LiveCallView] Segment handling failed', error);
        toast.error('Unable to save the recording segment');
      }
    },
    [companyGenId, referenceNo, session.cattleLiveSessionId, userSurveyorLoginId],
  );

  const handleRecordingLimitReached = useCallback(() => {
    toast.info(
      `Recording stopped: maximum ${LIVE_MAX_RECORDING_LABEL} per clip reached.`,
    );
    logEvent('RECORDING_STOPPED', {
      reason: 'MAX_DURATION_REACHED',
      maxSeconds: LIVE_MAX_RECORDING_SECONDS,
    });
  }, [logEvent]);

  const recorder = useSegmentRecorder(recordingVideoTrack, mixedAudioTrack, {
    segmentSeconds: LIVE_MAX_RECORDING_SECONDS,
    onSegment: handleSegment,
    onLimitReached: handleRecordingLimitReached,
  });
  const recorderRef = useRef(recorder);
  recorderRef.current = recorder;

  const connect = useCallback(async () => {
    setConnecting(true);
    setErrorMessage(null);
    const previousRoom = roomRef.current;
    roomRef.current = null;
    try {
      await previousRoom?.disconnect();
    } catch {
      // ignore
    }
    try {
      const tokenResponse = await miscLiveVerificationService.requestSurveyorToken(
        session.cattleLiveSessionId,
        { companyGenId, userSurveyorLoginId, surveyorRegId: surveyorRegId ?? null },
      );

      if (tokenResponse.httpStatus !== 'OK' || !tokenResponse.data?.livekitToken) {
        setErrorMessage(tokenResponse.message || 'Unable to join the live session');
        setConnecting(false);
        return;
      }

      const initialOwnerLocation = normalizeOwnerLocation({
        latitude: tokenResponse.data.ownerLatitude ?? undefined,
        longitude: tokenResponse.data.ownerLongitude ?? undefined,
        accuracy: tokenResponse.data.ownerLocationAccuracy ?? undefined,
        capturedAt: tokenResponse.data.ownerLocationDtm ?? undefined,
      });
      if (initialOwnerLocation) {
        ownerLocationRef.current = initialOwnerLocation;
        setOwnerLocation(initialOwnerLocation);
      }

      const room = new Room({ adaptiveStream: true, dynacast: true });
      roomRef.current = room;

      room.on(RoomEvent.DataReceived, (payload, _participant, _kind, topic) => {
        if (topic && topic !== LIVE_OWNER_LOCATION_TOPIC) return;
        try {
          const decoded = new TextDecoder().decode(payload);
          const parsedLocation = normalizeOwnerLocation(JSON.parse(decoded));
          if (parsedLocation) {
            ownerLocationRef.current = parsedLocation;
            setOwnerLocation(parsedLocation);
          }
        } catch {
          // Ignore malformed or unrelated data channel packets.
        }
      });

      room.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Video) {
          if (remoteVideoRef.current) {
            track.attach(remoteVideoRef.current);
          }
          setRemoteVideoTrack(track.mediaStreamTrack);
        } else if (track.kind === Track.Kind.Audio) {
          if (remoteAudioRef.current) {
            track.attach(remoteAudioRef.current);
            const playPromise = remoteAudioRef.current.play?.();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => setAudioBlocked(true));
            }
          }
          setRemoteAudioTrack(track.mediaStreamTrack);
        }
      });

      room.on(RoomEvent.TrackUnsubscribed, (track) => {
        if (track.kind === Track.Kind.Video) {
          track.detach();
          setRemoteVideoTrack(null);
        } else if (track.kind === Track.Kind.Audio) {
          track.detach();
          setRemoteAudioTrack(null);
        }
      });

      room.on(RoomEvent.ConnectionQualityChanged, (quality) => {
        setConnectionQuality(String(quality));
      });

      room.on(RoomEvent.Reconnecting, () => setConnectionQuality('reconnecting'));
      room.on(RoomEvent.Reconnected, () => setConnectionQuality('good'));
      room.on(RoomEvent.Disconnected, () => {
        if (recorderRef.current.state !== 'idle') {
          recorderRef.current.stop().catch(() => undefined);
        }
        if (mountedRef.current) {
          setConnected(false);
          setConnectionQuality('disconnected');
        }
      });

      await room.connect(tokenResponse.data.livekitUrl, tokenResponse.data.livekitToken);

      try {
        await room.startAudio();
      } catch {
        setAudioBlocked(true);
      }

      try {
        await room.localParticipant.setMicrophoneEnabled(true);
        const microphone = room.localParticipant.getTrackPublication(Track.Source.Microphone);
        setLocalMicTrack(microphone?.track?.mediaStreamTrack || null);
        setMicEnabled(true);
      } catch (microphoneError) {
        console.warn('[LiveCallView] Microphone could not be enabled', microphoneError);
        setMicEnabled(false);
        setLocalMicTrack(null);
      }

      // Attach tracks that were published before this participant connected.
      room.remoteParticipants.forEach((participant) => {
        participant.trackPublications.forEach((publication) => {
          const track = publication.track;
          if (!track) return;
          if (track.kind === Track.Kind.Video && remoteVideoRef.current) {
            track.attach(remoteVideoRef.current);
            setRemoteVideoTrack(track.mediaStreamTrack);
          } else if (track.kind === Track.Kind.Audio && remoteAudioRef.current) {
            track.attach(remoteAudioRef.current);
            const playPromise = remoteAudioRef.current.play?.();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => setAudioBlocked(true));
            }
            setRemoteAudioTrack(track.mediaStreamTrack);
          }
        });
      });

      if (mountedRef.current) {
        setConnected(true);
        setConnecting(false);
      }
    } catch (error) {
      // Do not log the raw error: the LiveKit signaling URL carries the access token.
      console.error(
        '[LiveCallView] Unable to connect',
        error instanceof Error ? error.message : 'unknown error',
      );
      if (mountedRef.current) {
        setErrorMessage('Unable to connect to LiveKit. Check the network and try again.');
        setConnecting(false);
      }
    }
  }, [companyGenId, session.cattleLiveSessionId, surveyorRegId, userSurveyorLoginId]);

  useEffect(() => {
    mountedRef.current = true;
    connect();
    return () => {
      mountedRef.current = false;
      const room = roomRef.current;
      roomRef.current = null;
      try {
        room?.disconnect();
      } catch {
        // ignore
      }
    };
  }, [connect]);

  // Hide the application navigation header (Dashboard, Cattle, etc.) and lock
  // page scrolling while the full-screen call view is active.
  useEffect(() => {
    document.body.classList.add('live-call-active');
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.classList.remove('live-call-active');
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (!connected) return;
    const interval = window.setInterval(() => setCallSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, [connected]);

  useEffect(() => {
    flushSegmentQueue(session.cattleLiveSessionId).catch(() => undefined);
    const interval = window.setInterval(() => {
      flushSegmentQueue(session.cattleLiveSessionId).catch(() => undefined);
    }, 30000);
    return () => window.clearInterval(interval);
  }, [session.cattleLiveSessionId]);

  const startRecording = () => {
    if (!recordingReady) {
      toast.info('Preparing recording overlay. Please try again in a moment.');
      return;
    }
    try {
      recorder.start();
      logEvent('RECORDING_STARTED', { maxSeconds: LIVE_MAX_RECORDING_SECONDS });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to start recording');
    }
  };

  const pauseRecording = () => {
    recorder.pause();
    logEvent('RECORDING_PAUSED');
  };

  const resumeRecording = () => {
    recorder.resume();
    logEvent('RECORDING_RESUMED');
  };

  const stopRecording = async () => {
    await recorder.stop();
    logEvent('RECORDING_STOPPED', { elapsedSeconds: recorder.elapsedSeconds });
  };

  const capturePhoto = async () => {
    if (!remoteVideoRef.current) {
      toast.error('Remote video is not ready yet');
      return;
    }
    if (!referenceNo) {
      toast.error('Claim reference number is missing');
      return;
    }
    if (photoCount >= LIVE_MAX_PHOTOS) {
      toast.error(`Maximum ${LIVE_MAX_PHOTOS} photos are allowed per live session`);
      return;
    }

    setUploadingPhoto(true);
    try {
      const capturedAt = new Date();
      const location = ownerLocationRef.current;
      const frame = await captureVideoFrame(remoteVideoRef.current, 0.92, {
        timestamp: capturedAt,
        location,
      });
      const fileName = `live-photo-${session.cattleLiveSessionId}-${Date.now()}.jpg`;
      const upload = await miscLiveVerificationService.uploadFile(
        new File([frame.blob], fileName, { type: 'image/jpeg' }),
        referenceNo,
        'images',
      );
      if (!upload?.uuid) {
        throw new Error(upload?.message || 'File upload failed');
      }

      const registration = await miscLiveVerificationService.registerMedia(
        session.cattleLiveSessionId,
        {
          companyGenId,
          userSurveyorLoginId,
          mediaType: 'PHOTO',
          fileUuid: upload.uuid,
          originalName: fileName,
          extension: 'jpg',
          uploadType: 'images',
          sizeBytes: frame.blob.size,
          sha256: frame.sha256,
          capturedDtm: capturedAt.toISOString(),
          ownerLatitude: location?.latitude ?? null,
          ownerLongitude: location?.longitude ?? null,
          ownerLocationAccuracy: location?.accuracy ?? null,
          ownerLocationDtm: location?.capturedAt || capturedAt.toISOString(),
        },
      );

      if (registration.httpStatus !== 'OK') {
        throw new Error(registration.message || 'Media registration failed');
      }

      setPhotoCount((count) => count + 1);
      toast.success(`Photo captured (${Math.min(photoCount + 1, LIVE_MAX_PHOTOS)}/${LIVE_MAX_PHOTOS})`);
    } catch (error) {
      console.error('[LiveCallView] Photo capture failed', error);
      toast.error(error instanceof Error ? error.message : 'Unable to capture photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const toggleMicrophone = async () => {
    const room = roomRef.current;
    if (!room) return;
    const next = !micEnabled;
    try {
      await room.localParticipant.setMicrophoneEnabled(next);
      setMicEnabled(next);
      const microphone = room.localParticipant.getTrackPublication(Track.Source.Microphone);
      setLocalMicTrack(next ? microphone?.track?.mediaStreamTrack || null : null);
    } catch (error) {
      console.warn('[LiveCallView] Unable to toggle microphone', error);
    }
  };

  const closeCall = async () => {
    if (recorder.state !== 'idle') {
      try {
        await recorder.stop();
      } catch {
        // ignore
      }
    }
    const room = roomRef.current;
    roomRef.current = null;
    try {
      await room?.disconnect();
    } catch {
      // ignore
    }
    onClose();
  };

  const endSession = async () => {
    setEnding(true);
    try {
      if (recorder.state !== 'idle') {
        await recorder.stop();
      }
      await flushSegmentQueue(session.cattleLiveSessionId);

      const room = roomRef.current;
      roomRef.current = null;
      try {
        await room?.disconnect();
      } catch {
        // ignore
      }

      const response = await miscLiveVerificationService.endSession(
        session.cattleLiveSessionId,
        { companyGenId, userSurveyorLoginId, surveyorRegId: surveyorRegId ?? null },
      );

      if (response.httpStatus !== 'OK') {
        toast.error(response.message || 'Unable to end the live session');
        setEnding(false);
        return;
      }

      toast.success('Live session ended');
      onEnded();
    } catch (error) {
      console.error('[LiveCallView] Unable to end live session', error);
      toast.error('Unable to end the live session');
      setEnding(false);
    }
  };

  const minutes = String(Math.floor(callSeconds / 60)).padStart(2, '0');
  const seconds = String(callSeconds % 60).padStart(2, '0');
  const recordingLabel = useMemo(() => {
    if (recorder.state === 'recording') return 'Recording';
    if (recorder.state === 'paused') return 'Paused';
    return 'Not recording';
  }, [recorder.state]);

  return (
    <div
      className="fixed inset-0 z-[10000] flex flex-col overflow-hidden text-white"
      style={{ backgroundColor: '#020617' }}
    >
      {isPortrait && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 300,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#ffffff',
            color: '#0f172a',
            padding: '0 24px',
            textAlign: 'center',
          }}
        >
          <Smartphone style={{ color: '#2563eb', width: 64, height: 64, marginBottom: 16, transform: 'rotate(90deg)' }} />
          <h2 style={{ color: '#0f172a', fontSize: 20, fontWeight: 600, marginBottom: 8 }}>
            Rotate your device to landscape
          </h2>
          <p style={{ color: '#1d4ed8', fontSize: 14, maxWidth: 360, lineHeight: 1.5 }}>
            Live Verification video is viewable and recordable only in landscape (horizontal) view.
            Turn your device sideways to continue the call.
          </p>
        </div>
      )}
      <div
        className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-3 py-2 sm:gap-3 sm:px-4 sm:py-3"
        style={{ backgroundColor: '#0f172a' }}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold sm:text-sm">
            Live verification · {session.sessionRef || `#${session.cattleLiveSessionId}`}
          </p>
          <p className="truncate text-[11px] text-slate-400 sm:text-xs">
            {session.referenceNo} ·{' '}
            {connected ? (remoteVideoTrack ? 'Live' : 'Waiting for owner') : statusLabel(session.status)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 text-[11px] sm:gap-2 sm:text-xs">
          {companyName && (
            <span
              className="hidden max-w-[220px] truncate rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white sm:flex"
              title={companyName}
            >
              {companyName}
            </span>
          )}
          <span className="flex items-center gap-1 rounded-full bg-white/10 px-2 py-1">
            <Wifi className="h-3 w-3" /> {connectionQuality}
          </span>
          <span className="rounded-full bg-white/10 px-2 py-1 font-mono">
            {minutes}:{seconds}
          </span>
          <button onClick={closeCall} className="rounded-full bg-white/10 p-2" title="Minimize">
            <Minimize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden bg-black">
        <video
          ref={remoteVideoRef}
          className="h-full w-full object-contain"
          autoPlay
          playsInline
        />
        <audio ref={remoteAudioRef} autoPlay />

        {!connected && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/80 text-center">
            {connecting ? (
              <>
                <Loader2 className="h-9 w-9 animate-spin text-blue-400" />
                <p className="text-sm text-slate-300">Connecting to the owner's camera...</p>
              </>
            ) : (
              <>
                <Video className="h-10 w-10 text-slate-500" />
                <p className="max-w-sm text-sm text-slate-300">
                  {errorMessage || 'Waiting for the owner. Ask them to open the shared link.'}
                </p>
                <button
                  onClick={connect}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold"
                >
                  Retry connection
                </button>
              </>
            )}
          </div>
        )}

        {connected && (
          <div className="pointer-events-none absolute bottom-2 left-2 max-w-[82%] rounded-md bg-black/60 px-2 py-1 text-[10px] leading-4 text-white sm:bottom-4 sm:left-4 sm:max-w-[70%] sm:rounded-lg sm:px-3 sm:py-2 sm:text-[11px]">
            <div className="truncate">Owner Location: {formatOwnerLocationValue(ownerLocation)}</div>
            <div>Date &amp; Time: {formatEvidenceDateTime()}</div>
          </div>
        )}

        {connected && recorder.state !== 'idle' && (
          <div className="absolute left-2 top-2 flex items-center gap-2 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-semibold sm:left-4 sm:top-4 sm:px-3 sm:text-xs">
            <Circle className="h-3 w-3 fill-white" /> {recordingLabel} · segment{' '}
            {recorder.segmentNo} · {formatClock(recorder.elapsedSeconds)} /{' '}
            {formatClock(LIVE_MAX_RECORDING_SECONDS)}
          </div>
        )}

        {audioBlocked && (
          <button
            onClick={() => {
              roomRef.current?.startAudio().then(() => setAudioBlocked(false)).catch(() => undefined);
            }}
            className="absolute right-4 top-4 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-black"
          >
            Enable call audio
          </button>
        )}
      </div>

      <div
        className="live-call-footer max-h-[42vh] shrink-0 overflow-y-auto border-t border-white/10 px-3 py-2 sm:max-h-none sm:overflow-visible sm:px-4 sm:py-3"
        style={{ backgroundColor: '#0f172a' }}
      >
        <div className="mb-2 hidden flex-wrap items-center gap-4 sm:mb-3 sm:flex">
          <AudioLevelMeter
            track={micEnabled ? localMicTrack : null}
            label={micEnabled ? 'Your mic' : 'Your mic (muted)'}
            dark
          />
          <AudioLevelMeter track={remoteAudioTrack} label="Owner audio" dark />
        </div>
        <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-300 sm:mb-3 sm:gap-2 sm:text-xs">
          <span className="inline-flex max-w-full items-center gap-1 truncate rounded-full border border-white/15 bg-white/5 px-2 py-0.5 sm:px-3 sm:py-1">
            Owner location: {formatOwnerLocationValue(ownerLocation)}
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 sm:px-3 sm:py-1">
            Max clip: {LIVE_MAX_RECORDING_LABEL}
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 sm:px-3 sm:py-1">
            Photos: {photoCount}/{LIVE_MAX_PHOTOS}
          </span>
        </div>
        <div className="mb-2 hidden flex-wrap gap-2 sm:mb-3 sm:flex">
          {LIVE_VERIFICATION_INSTRUCTIONS.map((instruction) => (
            <span
              key={instruction}
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300"
            >
              {instruction}
            </span>
          ))}
        </div>

        {recorder.error && (
          <p className="mb-2 rounded bg-red-500/20 px-3 py-2 text-xs text-red-200">{recorder.error}</p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={capturePhoto}
            disabled={
              !connected || !remoteVideoTrack || uploadingPhoto || photoCount >= LIVE_MAX_PHOTOS
            }
            title={
              photoCount >= LIVE_MAX_PHOTOS
                ? `Maximum ${LIVE_MAX_PHOTOS} photos reached for this session`
                : undefined
            }
            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900 disabled:bg-slate-600 disabled:text-slate-300"
          >
            {uploadingPhoto ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
            Capture photo
            <span className="rounded-full bg-slate-200 px-2 text-xs text-slate-700">
              {photoCount}/{LIVE_MAX_PHOTOS}
            </span>
          </button>

          {recorder.state === 'idle' ? (
            <button
              onClick={startRecording}
              disabled={!recordingReady}
              title={
                connected && remoteVideoTrack && !recordingReady
                  ? 'Preparing recording overlay...'
                  : undefined
              }
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold disabled:bg-slate-600"
            >
              <Circle className="h-4 w-4 fill-white" /> Record
            </button>
          ) : (
            <>
              {recorder.state === 'recording' ? (
                <button
                  onClick={pauseRecording}
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black"
                >
                  <Pause className="h-4 w-4" /> Pause
                </button>
              ) : (
                <button
                  onClick={resumeRecording}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold"
                >
                  <Play className="h-4 w-4" /> Resume
                </button>
              )}
              <button
                onClick={stopRecording}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold"
              >
                <Circle className="h-4 w-4" /> Stop
              </button>
            </>
          )}

          <button
            onClick={toggleMicrophone}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
              micEnabled ? 'bg-slate-700' : 'bg-white text-slate-900'
            }`}
          >
            {micEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            {micEnabled ? 'Mute' : 'Unmute'}
          </button>

          <div className="ml-auto">
            <button
              onClick={endSession}
              disabled={ending}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold disabled:bg-slate-600"
            >
              {ending ? <Loader2 className="h-4 w-4 animate-spin" /> : <PhoneOff className="h-4 w-4" />}
              End session
            </button>
          </div>
        </div>
        <p className="mt-2 hidden text-[11px] text-slate-500 sm:block">
          Recording uses the owner's video plus mixed audio with the owner's GPS location and
          date/time watermark. Maximum {LIVE_MAX_RECORDING_LABEL} per clip; clips
          upload automatically and are retried if the network drops. Maximum {LIVE_MAX_PHOTOS} photos
          per session.
        </p>
      </div>
    </div>
  );
}

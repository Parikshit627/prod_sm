import { useEffect, useState } from 'react';

/**
 * Mixes the owner's remote audio with the surveyor microphone into a single
 * audio track suitable for MediaRecorder.
 *
 * The remote track is NOT routed to the speakers here; the LiveKit room already
 * plays the owner audio. Routing the microphone to the AudioContext destination
 * would create an echo, so only the recorder destination is fed.
 */
export function useAudioMixer(
  remoteAudioTrack?: MediaStreamTrack | null,
  localMicTrack?: MediaStreamTrack | null,
): MediaStreamTrack | null {
  const [mixedTrack, setMixedTrack] = useState<MediaStreamTrack | null>(null);

  useEffect(() => {
    if (!remoteAudioTrack && !localMicTrack) {
      setMixedTrack(null);
      return;
    }

    const AudioContextCtor: any =
      (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextCtor) {
      setMixedTrack(null);
      return;
    }

    let context: any = null;
    const sources: any[] = [];

    try {
      context = new AudioContextCtor();
      if (typeof context.resume === 'function') {
        context.resume().catch(() => undefined);
      }
      const destination = context.createMediaStreamDestination();

      const attach = (track: MediaStreamTrack | null | undefined) => {
        if (!track) return;
        try {
          const stream = new MediaStream([track]);
          const source = context.createMediaStreamSource(stream);
          source.connect(destination);
          sources.push(source);
        } catch (error) {
          console.warn('[useAudioMixer] Unable to attach audio track', error);
        }
      };

      attach(remoteAudioTrack);
      attach(localMicTrack);

      const result = destination.stream.getAudioTracks()[0] || null;
      setMixedTrack(result);
    } catch (error) {
      console.warn('[useAudioMixer] Unable to create audio mixer', error);
      setMixedTrack(null);
    }

    return () => {
      sources.forEach((source) => {
        try {
          source.disconnect();
        } catch {
          // ignore
        }
      });
      try {
        context?.close?.();
      } catch {
        // ignore
      }
      setMixedTrack(null);
    };
  }, [remoteAudioTrack, localMicTrack]);

  return mixedTrack;
}

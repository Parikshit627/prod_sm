import { useEffect, useRef, useState, type RefObject } from 'react';
import { drawEvidenceOverlay, type OwnerLocation } from './evidenceOverlay';

/**
 * Produces a live canvas-captured video track that has the owner's GPS
 * location and the current date/time drawn onto every frame. Recording this
 * track (instead of the raw LiveKit track) embeds the watermark into the final
 * WebM/MP4 file; photo capture uses the same overlay helper directly.
 */
export function useWatermarkedVideoTrack(
  videoRef: RefObject<HTMLVideoElement | null>,
  sourceTrack: MediaStreamTrack | null,
  location: OwnerLocation | null,
  active: boolean,
): MediaStreamTrack | null {
  const [watermarkedTrack, setWatermarkedTrack] = useState<MediaStreamTrack | null>(null);
  const locationRef = useRef<OwnerLocation | null>(location);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  useEffect(() => {
    if (!active || !sourceTrack) {
      setWatermarkedTrack(null);
      return;
    }
    const video = videoRef.current;
    if (!video) {
      setWatermarkedTrack(null);
      return;
    }
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const captureStream =
      typeof (canvas as any).captureStream === 'function'
        ? (canvas as any).captureStream.bind(canvas)
        : null;
    if (!context || !captureStream) {
      setWatermarkedTrack(null);
      return;
    }

    let stream: MediaStream | null = null;
    let intervalId: number | null = null;
    try {
      stream = captureStream(20) as MediaStream;
      const track = stream.getVideoTracks()[0] || null;
      if (!track) {
        setWatermarkedTrack(null);
        return;
      }

      const drawFrame = () => {
        const width = video.videoWidth;
        const height = video.videoHeight;
        if (!width || !height || video.readyState < 2) return;
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        context.drawImage(video, 0, 0, width, height);
        drawEvidenceOverlay(context, width, height, {
          timestamp: new Date(),
          location: locationRef.current,
        });
      };

      drawFrame();
      intervalId = window.setInterval(drawFrame, 50);
      setWatermarkedTrack(track);
    } catch (error) {
      console.warn('[useWatermarkedVideoTrack] Canvas capture unavailable', error);
      setWatermarkedTrack(null);
    }

    return () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
      try {
        stream?.getTracks().forEach((track) => track.stop());
      } catch {
        // ignore
      }
      setWatermarkedTrack(null);
    };
  }, [active, sourceTrack, videoRef]);

  return watermarkedTrack;
}

import { useEffect, useRef, useState, type RefObject } from 'react';
import { drawEvidenceOverlay, type OwnerLocation } from './evidenceOverlay';

/** Recorded Live Verification video is always horizontal 16:9 landscape. */
export const LIVE_RECORDING_WIDTH = 1280;
export const LIVE_RECORDING_HEIGHT = 720;

/**
 * Produces a live canvas-captured video track that has the owner's GPS
 * location and the current date/time drawn onto every frame. The output canvas
 * is fixed to landscape (1280x720); portrait source frames are center-cropped
 * so the final recording is always horizontal, never vertical.
 * Recording this track (instead of the raw LiveKit track) embeds the watermark
 * into the final WebM/MP4 file; photo capture uses the same overlay helper.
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
        const sourceWidth = video.videoWidth;
        const sourceHeight = video.videoHeight;
        if (!sourceWidth || !sourceHeight || video.readyState < 2) return;
        if (
          canvas.width !== LIVE_RECORDING_WIDTH ||
          canvas.height !== LIVE_RECORDING_HEIGHT
        ) {
          canvas.width = LIVE_RECORDING_WIDTH;
          canvas.height = LIVE_RECORDING_HEIGHT;
        }

        // Center-crop the source frame to the fixed landscape 16:9 canvas so
        // recorded video is always horizontal (portrait phone streams are not
        // saved as vertical videos).
        const targetAspect = LIVE_RECORDING_WIDTH / LIVE_RECORDING_HEIGHT;
        const sourceAspect = sourceWidth / sourceHeight;
        let cropX = 0;
        let cropY = 0;
        let cropWidth = sourceWidth;
        let cropHeight = sourceHeight;
        if (sourceAspect > targetAspect) {
          cropWidth = sourceHeight * targetAspect;
          cropX = (sourceWidth - cropWidth) / 2;
        } else if (sourceAspect < targetAspect) {
          cropHeight = sourceWidth / targetAspect;
          cropY = (sourceHeight - cropHeight) / 2;
        }

        context.drawImage(
          video,
          cropX,
          cropY,
          cropWidth,
          cropHeight,
          0,
          0,
          LIVE_RECORDING_WIDTH,
          LIVE_RECORDING_HEIGHT,
        );
        drawEvidenceOverlay(context, LIVE_RECORDING_WIDTH, LIVE_RECORDING_HEIGHT, {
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

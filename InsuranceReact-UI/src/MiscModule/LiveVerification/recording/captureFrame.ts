import { drawEvidenceOverlay, type EvidenceOverlayOptions } from './evidenceOverlay';

/**
 * Fixed portrait photo size for the photo sheet: height 4 : width 3.
 * 1200 x 1600 px keeps the same 3:4 ratio for every capture regardless of the
 * owner camera's native orientation/resolution.
 */
export const PHOTO_CAPTURE_WIDTH = 1200;
export const PHOTO_CAPTURE_HEIGHT = 1600;

export interface CapturedFrame {
  blob: Blob;
  sha256: string;
  width: number;
  height: number;
}

export async function sha256Hex(data: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export async function captureVideoFrame(
  video: HTMLVideoElement,
  quality = 0.92,
  overlay?: EvidenceOverlayOptions,
): Promise<CapturedFrame> {
  const sourceWidth = video.videoWidth;
  const sourceHeight = video.videoHeight;
  if (!sourceWidth || !sourceHeight) {
    throw new Error('Remote video is not ready yet');
  }

  // Center-crop the live frame to the fixed 3:4 (width:height) portrait ratio.
  const targetAspect = PHOTO_CAPTURE_WIDTH / PHOTO_CAPTURE_HEIGHT;
  const sourceAspect = sourceWidth / sourceHeight;
  let cropWidth = sourceWidth;
  let cropHeight = sourceHeight;
  if (sourceAspect > targetAspect) {
    cropWidth = sourceHeight * targetAspect;
  } else if (sourceAspect < targetAspect) {
    cropHeight = sourceWidth / targetAspect;
  }
  const cropX = (sourceWidth - cropWidth) / 2;
  const cropY = (sourceHeight - cropHeight) / 2;

  const canvas = document.createElement('canvas');
  canvas.width = PHOTO_CAPTURE_WIDTH;
  canvas.height = PHOTO_CAPTURE_HEIGHT;

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Unable to create canvas context');
  }
  context.drawImage(
    video,
    cropX,
    cropY,
    cropWidth,
    cropHeight,
    0,
    0,
    PHOTO_CAPTURE_WIDTH,
    PHOTO_CAPTURE_HEIGHT,
  );
  if (overlay) {
    drawEvidenceOverlay(context, PHOTO_CAPTURE_WIDTH, PHOTO_CAPTURE_HEIGHT, overlay);
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          reject(new Error('Unable to capture frame'));
        }
      },
      'image/jpeg',
      quality,
    );
  });

  const sha256 = await sha256Hex(await blob.arrayBuffer());
  return { blob, sha256, width: PHOTO_CAPTURE_WIDTH, height: PHOTO_CAPTURE_HEIGHT };
}

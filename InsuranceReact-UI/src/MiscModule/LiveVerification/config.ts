/**
 * Live Cattle Video Verification feature configuration.
 * Mirrors the backend LIVE_VERIFICATION_ENABLED flag; set
 * VITE_LIVE_VERIFICATION_ENABLED=true at build time for a pilot.
 */

const ENV = ((import.meta as any).env || {}) as Record<string, string | undefined>;

export const LIVE_VERIFICATION_ENABLED =
  String(ENV.VITE_LIVE_VERIFICATION_ENABLED ?? 'true').toLowerCase() === 'true';

/** Maximum duration of one live recording clip. */
export const LIVE_MAX_RECORDING_SECONDS = 1 * 60;

/** Human-readable label for the maximum recording clip length. */
export const LIVE_MAX_RECORDING_LABEL =
  LIVE_MAX_RECORDING_SECONDS === 60
    ? '1 minute'
    : `${LIVE_MAX_RECORDING_SECONDS / 60} minutes`;

/** Maximum number of photos that can be captured in one live session. */
export const LIVE_MAX_PHOTOS = 20;

/** Maximum media preview frame size in CSS pixels (about 5 inches at 96 DPI). */
export const LIVE_MEDIA_PREVIEW_MAX_PX = 480;

/** LiveKit data channel topic used to share the owner's GPS location. */
export const LIVE_OWNER_LOCATION_TOPIC = 'cattle-live-location';

export const LIVE_VERIFICATION_INSTRUCTIONS = [
  "Show the animal's face and identification tag",
  'Walk the animal slowly so both sides are visible',
  'Keep the animal in a well-lit area',
  'Sprinkle water gently if the animal is restless',
  'Do not cover the camera or leave the frame',
];

export const LIVE_TERMINAL_STATUSES = ['ENDED', 'EXPIRED', 'REVOKED'];

export const normalizeMobileForWhatsApp = (mobile?: string | null): string | null => {
  if (!mobile) return null;
  const digits = String(mobile).replace(/[^0-9]/g, '');
  if (!digits) return null;
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.substring(1)}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  if (digits.length === 13 && digits.startsWith('091')) return `91${digits.substring(3)}`;
  if (digits.length > 10) return digits;
  return null;
};

export const statusLabel = (status?: string | null): string => {
  switch ((status || '').toUpperCase()) {
    case 'CREATED':
      return 'Link created';
    case 'WAITING':
      return 'Waiting for participant';
    case 'ACTIVE':
      return 'Live';
    case 'ENDED':
      return 'Ended';
    case 'EXPIRED':
      return 'Expired';
    case 'REVOKED':
      return 'Revoked';
    default:
      return status || 'Unknown';
  }
};

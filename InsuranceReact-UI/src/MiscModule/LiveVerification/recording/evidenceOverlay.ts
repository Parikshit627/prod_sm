export interface OwnerLocation {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  capturedAt?: string | null;
}

export interface EvidenceOverlayOptions {
  timestamp?: Date | string | number;
  location?: OwnerLocation | null;
}

const pad2 = (value: number): string => String(value).padStart(2, '0');

export const normalizeOwnerLocation = (
  value: Partial<OwnerLocation> | null | undefined,
): OwnerLocation | null => {
  if (!value) return null;
  const latitude = Number(value.latitude);
  const longitude = Number(value.longitude);
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 ||
    Math.abs(longitude) > 180
  ) {
    return null;
  }
  const rawAccuracy = value.accuracy == null ? null : Number(value.accuracy);
  const accuracy =
    rawAccuracy != null && Number.isFinite(rawAccuracy) && rawAccuracy >= 0
      ? rawAccuracy
      : null;
  return {
    latitude,
    longitude,
    accuracy,
    capturedAt: value.capturedAt ? String(value.capturedAt) : null,
  };
};

const formatCoordinates = (location: OwnerLocation): string => {
  const latDirection = location.latitude >= 0 ? 'N' : 'S';
  const lonDirection = location.longitude >= 0 ? 'E' : 'W';
  return `${Math.abs(location.latitude).toFixed(6)}° ${latDirection}, ${Math.abs(
    location.longitude,
  ).toFixed(6)}° ${lonDirection}`;
};

export const formatOwnerLocationValue = (
  location: Partial<OwnerLocation> | null | undefined,
): string => {
  const normalized = normalizeOwnerLocation(location);
  if (!normalized) return 'Not available';
  const accuracy =
    normalized.accuracy != null ? ` (±${Math.round(normalized.accuracy)} m)` : '';
  return `${formatCoordinates(normalized)}${accuracy}`;
};

export const formatEvidenceDateTime = (
  value: Date | string | number = new Date(),
): string => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown date/time';
  const datePart = `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
  const hours24 = date.getHours();
  const suffix = hours24 >= 12 ? 'pm' : 'am';
  const hours12 = hours24 % 12 || 12;
  const timePart = `${pad2(hours12)}:${pad2(date.getMinutes())}:${pad2(
    date.getSeconds(),
  )} ${suffix}`;
  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absoluteOffset = Math.abs(offsetMinutes);
  const timezone = `GMT${sign}${pad2(Math.floor(absoluteOffset / 60))}:${pad2(
    absoluteOffset % 60,
  )}`;
  return `${datePart}, ${timePart} (${timezone})`;
};

const roundedRect = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) => {
  const safeRadius = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + safeRadius, y);
  context.lineTo(x + width - safeRadius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  context.lineTo(x + width, y + height - safeRadius);
  context.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  context.lineTo(x + safeRadius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  context.lineTo(x, y + safeRadius);
  context.quadraticCurveTo(x, y, x + safeRadius, y);
  context.closePath();
};

/**
 * Draws the owner GPS location and capture date/time watermark onto a photo
 * or video frame. Font and banner sizes scale with the frame width so the
 * stamp stays readable on both phone videos and full-size photos.
 */
export const drawEvidenceOverlay = (
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: EvidenceOverlayOptions = {},
): void => {
  if (!width || !height) return;

  const locationText = `Owner Location: ${formatOwnerLocationValue(options.location)}`;
  const dateTimeText = `Date & Time: ${formatEvidenceDateTime(options.timestamp ?? new Date())}`;
  const padding = Math.max(10, Math.round(width * 0.018));
  const maxTextWidth = Math.max(80, width - padding * 2);
  let fontSize = Math.max(11, Math.min(34, Math.round(width * 0.022)));

  context.save();
  context.textBaseline = 'top';
  const measure = (size: number, text: string) => {
    context.font = `600 ${size}px Arial, Helvetica, sans-serif`;
    return context.measureText(text).width;
  };

  // Shrink the font on narrow portrait frames so the coordinate line fits.
  while (
    fontSize > 10 &&
    (measure(fontSize, locationText) > maxTextWidth ||
      measure(fontSize, dateTimeText) > maxTextWidth)
  ) {
    fontSize -= 1;
  }

  const lineHeight = Math.round(fontSize * 1.35);
  const bannerHeight = lineHeight * 2 + padding * 2;
  const bannerY = Math.max(0, height - bannerHeight - padding);
  const bannerRadius = Math.max(6, Math.round(fontSize * 0.35));

  roundedRect(context, padding, bannerY, maxTextWidth, bannerHeight, bannerRadius);
  context.fillStyle = 'rgba(0, 0, 0, 0.64)';
  context.fill();

  context.fillStyle = '#ffffff';
  context.font = `600 ${fontSize}px Arial, Helvetica, sans-serif`;
  context.fillText(locationText, padding * 1.6, bannerY + padding);
  context.fillText(dateTimeText, padding * 1.6, bannerY + padding + lineHeight);
  context.restore();
};

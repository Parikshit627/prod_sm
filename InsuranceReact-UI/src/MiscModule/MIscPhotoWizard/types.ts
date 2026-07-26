/**
 * Shared TypeScript Interfaces for Photo Wizard Application
 */

/** Gallery item representing a photo, video, or document in the library */
export interface GalleryItem {
  id: string;
  name: string;
  type: 'photo' | 'video' | 'document';
  imageUrl?: string; // For actual image preview
  videoUrl?: string; // For video files
  category?: 'initial' | 'intermediate' | 'complete' | 'spot';
  source?: 'manual' | 'api'; // Differentiates user uploads from API-loaded photos
  documentType?: string; // For documents: 'RC Book', 'Driving License', etc.
  isPDF?: boolean; // Track if it's a PDF for special rendering
  customName?: string; // User-assigned name from dropdown
  itemCategory?: 'spot' | 'ini' | 'int' | 'com'; // Per-item category marking
}

/** Item that has been dragged and dropped onto a sheet */
export interface DroppedItem {
  id: string;
  name: string;
  number: number;
  sheetId: number; // Which sheet this item belongs to
  x: number;
  y: number;
  imageUrl?: string;
  frameIndex?: number; // For layout mode - which photo frame (0-7 for 8-photo layout, etc.)
  type?: 'photo' | 'video' | 'document'; // Track whether this is a photo or document
}

/** Legacy interface - may be removed in future refactor */
export interface DrawingAction {
  tool: string;
  color: string;
  points: Array<{ x: number; y: number }>;
  sheetId: number;
}

/** Drawing shape/annotation on a sheet for damage indication */
export interface DrawnShape {
  id: string;
  type: string; // 'arrow', 'circle', 'rectangle', 'pen'
  sheetId: number; // Which sheet this shape belongs to
  x: number;
  y: number;
  width?: number; // For rectangles
  height?: number; // For rectangles
  radius?: number; // For circles
  color: string; // Drawing color (red, blue, green)
  endX?: number; // For arrows and lines
  endY?: number; // For arrows and lines
}

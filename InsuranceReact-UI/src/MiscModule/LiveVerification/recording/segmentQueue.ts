/**
 * Durable retry queue for recorded segments. A segment is written to
 * IndexedDB before the first upload attempt and deleted only after the
 * file upload and media registration both succeed.
 */

export interface QueuedSegment {
  id: string;
  sessionId: number;
  companyGenId: string;
  referenceNo: string;
  userSurveyorLoginId?: string;
  blob: Blob;
  fileName: string;
  mimeType: string;
  extension: string;
  segmentNo: number;
  durationSeconds: number;
  sha256: string;
  capturedDtm: string;
  sizeBytes: number;
  createdAt: number;
  ownerLatitude?: number | null;
  ownerLongitude?: number | null;
  ownerLocationAccuracy?: number | null;
  ownerLocationDtm?: string | null;
}

const DB_NAME = 'cattle-live-segments';
const STORE_NAME = 'segments';
const DB_VERSION = 1;

const openDatabase = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Unable to open segment queue'));
  });

export async function putSegment(segment: QueuedSegment): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put(segment);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('Unable to queue segment'));
  });
  database.close();
}

export async function deleteSegment(id: string): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('Unable to delete segment'));
  });
  database.close();
}

export async function getSegmentsForSession(sessionId: number): Promise<QueuedSegment[]> {
  const segments = await getAllSegments();
  return segments
    .filter((segment) => segment.sessionId === sessionId)
    .sort((first, second) => first.segmentNo - second.segmentNo);
}

export async function getAllSegments(): Promise<QueuedSegment[]> {
  const database = await openDatabase();
  const segments = await new Promise<QueuedSegment[]>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve((request.result || []) as QueuedSegment[]);
    request.onerror = () => reject(request.error || new Error('Unable to read segment queue'));
  });
  database.close();
  return segments;
}

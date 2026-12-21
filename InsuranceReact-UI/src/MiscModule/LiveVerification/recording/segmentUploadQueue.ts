import { miscLiveVerificationService } from '../../services/misc-live-verification-service';
import {
  deleteSegment,
  getAllSegments,
  getSegmentsForSession,
  putSegment,
  type QueuedSegment,
} from './segmentQueue';

const uploadSegment = async (segment: QueuedSegment): Promise<boolean> => {
  try {
    const file = new File([segment.blob], segment.fileName, {
      type: segment.mimeType,
    });

    const upload = await miscLiveVerificationService.uploadFile(
      file,
      segment.referenceNo,
      'video',
    );
    if (!upload?.uuid) {
      return false;
    }

    const registration = await miscLiveVerificationService.registerMedia(segment.sessionId, {
      companyGenId: segment.companyGenId,
      userSurveyorLoginId: segment.userSurveyorLoginId,
      mediaType: 'RECORDING',
      fileUuid: upload.uuid,
      originalName: segment.fileName,
      extension: segment.extension,
      uploadType: 'video',
      sizeBytes: segment.sizeBytes,
      sha256: segment.sha256,
      capturedDtm: segment.capturedDtm,
      segmentNo: segment.segmentNo,
      durationSeconds: segment.durationSeconds,
      ownerLatitude: segment.ownerLatitude,
      ownerLongitude: segment.ownerLongitude,
      ownerLocationAccuracy: segment.ownerLocationAccuracy,
      ownerLocationDtm: segment.ownerLocationDtm,
    });

    if (registration?.httpStatus !== 'OK') {
      return false;
    }

    await deleteSegment(segment.id);
    return true;
  } catch (error) {
    console.warn('[segmentUploadQueue] Segment upload failed; kept for retry', error);
    return false;
  }
};

export async function enqueueAndUploadSegment(segment: QueuedSegment): Promise<boolean> {
  try {
    await putSegment(segment);
  } catch (error) {
    console.warn('[segmentUploadQueue] Unable to persist segment before upload', error);
  }
  return uploadSegment(segment);
}

export async function flushSegmentQueue(sessionId: number): Promise<void> {
  let pending: QueuedSegment[] = [];
  try {
    pending = await getSegmentsForSession(sessionId);
  } catch (error) {
    console.warn('[segmentUploadQueue] Unable to read pending segments', error);
    return;
  }

  for (const segment of pending) {
    const uploaded = await uploadSegment(segment);
    if (!uploaded) {
      // Keep order: if one segment fails, retry the rest on the next tick.
      return;
    }
  }
}

/**
 * Retries every pending segment, including sessions from a previous page load
 * that the surveyor has not reopened. Per-session order is preserved and a
 * failed segment stops the queue for that session only.
 */
export async function flushAllSegmentQueues(): Promise<void> {
  let pending: QueuedSegment[] = [];
  try {
    pending = await getAllSegments();
  } catch (error) {
    console.warn('[segmentUploadQueue] Unable to read pending segments', error);
    return;
  }

  pending.sort((first, second) => {
    if (first.sessionId !== second.sessionId) return first.sessionId - second.sessionId;
    return first.segmentNo - second.segmentNo;
  });

  const failedSessions = new Set<number>();
  for (const segment of pending) {
    if (failedSessions.has(segment.sessionId)) continue;
    const uploaded = await uploadSegment(segment);
    if (!uploaded) {
      failedSessions.add(segment.sessionId);
    }
  }
}

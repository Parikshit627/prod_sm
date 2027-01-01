import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Loader2,
  Phone,
  PlayCircle,
  RefreshCw,
  ShieldOff,
  Square,
  Video,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAppSelector } from '../../store/hooks';
import type { RootState } from '../../store/store';
import { miscLiveVerificationService } from '../services/misc-live-verification-service';
import type {
  LiveMediaItem,
  LiveSessionEvent,
  LiveSessionSummary,
} from '../services/misc-live-verification-service';
import { miscIntimationService } from '../services/misc-intimation-service';
import { LiveSessionLauncher } from './LiveSessionLauncher';
import { flushAllSegmentQueues } from './recording/segmentUploadQueue';
import { formatOwnerLocationValue } from './recording/evidenceOverlay';
import './LiveVerificationTab.css';
import {
  LIVE_MEDIA_PREVIEW_MAX_PX,
  LIVE_TERMINAL_STATUSES,
  LIVE_VERIFICATION_ENABLED,
  statusLabel,
} from './config';

const LiveCallView = React.lazy(() => import('./LiveCallView'));

interface LiveVerificationTabProps {
  cattleIntimationGenId?: number;
  referenceNo: string;
  readOnly?: boolean;
}

interface ClaimMeta {
  insuredMobile?: string;
  claimNo?: string;
  insuredName?: string;
}

const formatDateTime = (value?: string | null): string => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
};

const formatDuration = (seconds?: number | null): string => {
  if (!seconds || seconds <= 0) return '0s';
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remaining = total % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${remaining}s`;
  return `${remaining}s`;
};

const formatFileSize = (bytes?: number | null): string => {
  if (!bytes || bytes <= 0) return '-';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const saveBlobAsFile = (blob: Blob, fileName: string) => {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = fileName;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30000);
};

const ensureMp4FileName = (name: string): string => {
  if (/\.mp4$/i.test(name)) return name;
  if (/\.[^./\\]+$/.test(name)) return name.replace(/\.[^./\\]+$/, '.mp4');
  return `${name}.mp4`;
};

const statusClasses = (status: string): string => {
  switch ((status || '').toUpperCase()) {
    case 'ACTIVE':
      return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'WAITING':
      return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'CREATED':
      return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'ENDED':
      return 'bg-slate-100 text-slate-600 border-slate-200';
    case 'EXPIRED':
      return 'bg-orange-100 text-orange-700 border-orange-200';
    case 'REVOKED':
      return 'bg-red-100 text-red-700 border-red-200';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200';
  }
};

export function LiveVerificationTab({
  cattleIntimationGenId,
  referenceNo,
  readOnly,
}: LiveVerificationTabProps) {
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState<LiveSessionSummary[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [claimMeta, setClaimMeta] = useState<ClaimMeta>({});
  const [callSession, setCallSession] = useState<LiveSessionSummary | null>(null);
  const [expandedSessionId, setExpandedSessionId] = useState<number | null>(null);
  const [photoUrls, setPhotoUrls] = useState<Record<number, { item: LiveMediaItem; url: string | null }[]>>({});
  const [recordingUrls, setRecordingUrls] = useState<Record<string, string | null>>({});
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<{
    url: string;
    name: string;
    capturedDtm?: string | null;
  } | null>(null);
  const convertedVideosRef = useRef<Map<string, Blob>>(new Map());

  const companyGenId = localStorage.getItem('companyGenId') || '';
  const userSurveyorLoginId = localStorage.getItem('userName') || '';
  const claimType =
  new URLSearchParams(window.location.search)
    .get('claimType')?.toUpperCase() || 'CATTLE';

  const reduxClaim = useAppSelector(
    (state: RootState) => state.miscIntimation.cattleIntimationDetails,
  );
  const companyName =
    useAppSelector((state: RootState) => state.companyRegistration.fullName) ||
    localStorage.getItem('fullName') ||
    localStorage.getItem('companyGenId') ||
    '';

  const effectiveClaimMeta = useMemo<ClaimMeta>(
    () => ({
      insuredMobile: claimMeta.insuredMobile || reduxClaim?.insuredMobile,
      claimNo: claimMeta.claimNo || reduxClaim?.claimNo,
      insuredName: claimMeta.insuredName || reduxClaim?.insuredName,
    }),
    [claimMeta, reduxClaim],
  );

  useEffect(() => {
    if (!cattleIntimationGenId) return;
    // Fetch by the URL claim id so the share message is correct even after a
    // hard refresh where Redux still holds another claim or is empty.
    miscIntimationService
      .getCattleIntimationDetails({ cattleIntimationGenId })
      .then((response) => {
        if (response?.data) {
          setClaimMeta({
            insuredMobile: response.data.insuredMobile,
            claimNo: response.data.claimNo,
            insuredName: response.data.insuredName,
          });
        }
      })
      .catch(() => undefined);
  }, [cattleIntimationGenId]);

  const loadSessions = useCallback(async () => {
    if (!cattleIntimationGenId) {
      setErrorMessage('Cattle claim id is missing from the URL');
      return;
    }
    if (!companyGenId) {
      setErrorMessage('Company details are missing. Please sign in again.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const response = await miscLiveVerificationService.listSessions({
        cattleIntimationGenId,
        companyGenId,
  claimType,
      });
      if (response.httpStatus === 'OK' && response.data?.sessions) {
        setSessions(response.data.sessions);
      } else if (response.httpStatus === 'NO_CONTENT') {
        setSessions([]);
      } else {
        setSessions([]);
        setErrorMessage(response.message || 'Unable to load live sessions');
      }
    } catch (error) {
      console.error('[LiveVerificationTab] Unable to load sessions', error);
      setSessions([]);
      setErrorMessage('Unable to load live sessions');
    } finally {
      setLoading(false);
    }
  }, [cattleIntimationGenId, companyGenId, claimType]);

  useEffect(() => {
    if (LIVE_VERIFICATION_ENABLED) {
      loadSessions();
    }
  }, [loadSessions]);

  useEffect(() => {
    if (!LIVE_VERIFICATION_ENABLED) return;
    // Retry segments left in IndexedDB by a previous page load or network drop.
    flushAllSegmentQueues().catch(() => undefined);
  }, []);

  const openCall = (session: LiveSessionSummary) => {
    setCallSession(session);
  };

  const copyInviteLink = async (session: LiveSessionSummary) => {
    if (!session.inviteUrl) {
      toast.error('Owner link is not available for this session');
      return;
    }
    try {
      await navigator.clipboard.writeText(session.inviteUrl);
      toast.success('Owner link copied');
      miscLiveVerificationService
        .postEvent(session.cattleLiveSessionId, {
          companyGenId,
          userSurveyorLoginId,
          eventType: 'LINK_SHARED',
          details: JSON.stringify({ channel: 'COPY' }),
        })
        .catch(() => undefined);
    } catch (error) {
      console.error('[LiveVerificationTab] Copy link failed', error);
      toast.error('Unable to copy the link');
    }
  };

  const revokeSession = async (session: LiveSessionSummary) => {
    if (!window.confirm('Revoke this live verification link? The owner will no longer be able to join.')) {
      return;
    }
    try {
      const response = await miscLiveVerificationService.revokeSession(
        session.cattleLiveSessionId,
        { companyGenId, userSurveyorLoginId },
      );
      if (response.httpStatus !== 'OK') {
        toast.error(response.message || 'Unable to revoke the link');
        return;
      }
      toast.success('Live link revoked');
      loadSessions();
    } catch (error) {
      console.error('[LiveVerificationTab] Revoke failed', error);
      toast.error('Unable to revoke the link');
    }
  };

  const endSession = async (session: LiveSessionSummary) => {
    if (!window.confirm('End this live session now? The recording will stop on the surveyor side.')) {
      return;
    }
    try {
      const response = await miscLiveVerificationService.endSession(
        session.cattleLiveSessionId,
        { companyGenId, userSurveyorLoginId },
      );
      if (response.httpStatus !== 'OK') {
        toast.error(response.message || 'Unable to end the session');
        return;
      }
      toast.success('Live session ended');
      loadSessions();
    } catch (error) {
      console.error('[LiveVerificationTab] End failed', error);
      toast.error('Unable to end the session');
    }
  };

  const loadPhotos = async (session: LiveSessionSummary) => {
    const photos = (session.media || []).filter((item) => item.mediaType === 'PHOTO');
    const loaded = await Promise.all(
      photos.map(async (item) => {
        try {
          const url = await miscLiveVerificationService.getFileAsDataUrl(
            item.fileUuid,
            item.referenceNo || session.referenceNo || referenceNo,
            'images',
          );
          return { item, url };
        } catch {
          return { item, url: null };
        }
      }),
    );
    setPhotoUrls((previous) => ({ ...previous, [session.cattleLiveSessionId]: loaded }));
  };

  const loadRecording = async (session: LiveSessionSummary, item: LiveMediaItem) => {
    try {
      const url = await miscLiveVerificationService.getFileAsDataUrl(
        item.fileUuid,
        item.referenceNo || session.referenceNo || referenceNo,
        'video',
      );
      setRecordingUrls((previous) => ({ ...previous, [item.fileUuid]: url }));
    } catch (error) {
      console.error('[LiveVerificationTab] Unable to load recording', error);
      toast.error('Unable to load the recording');
    }
  };

  const getMediaBlob = async (
    session: LiveSessionSummary,
    item: LiveMediaItem,
    uploadType: 'images' | 'video',
  ): Promise<Blob> => {
    const url = await miscLiveVerificationService.getFileAsDataUrl(
      item.fileUuid,
      item.referenceNo || session.referenceNo || referenceNo,
      uploadType,
    );
    if (!url) {
      throw new Error('File not found');
    }
    const response = await fetch(url);
    return await response.blob();
  };

  const getVideoForDownload = async (
    session: LiveSessionSummary,
    item: LiveMediaItem,
  ): Promise<{ blob: Blob; fileName: string }> => {
    const originalName =
      item.originalName || `live-segment-${item.mediaId}.${item.extension || 'webm'}`;
    const cacheKey = item.fileUuid || `media-${item.mediaId}`;
    let blob = await getMediaBlob(session, item, 'video');
    const alreadyMp4 =
      blob.type.toLowerCase().includes('mp4') ||
      item.extension?.toLowerCase() === 'mp4' ||
      /\.mp4$/i.test(originalName);
    if (!alreadyMp4) {
      const cached = convertedVideosRef.current.get(cacheKey);
      if (cached) {
        blob = cached;
      } else {
        const { convertToMp4 } = await import('./recording/mp4Transcoder');
        blob = await convertToMp4(blob, originalName);
        convertedVideosRef.current.set(cacheKey, blob);
      }
    }
    return { blob, fileName: ensureMp4FileName(originalName) };
  };

  const downloadMedia = async (session: LiveSessionSummary, item: LiveMediaItem) => {
    if (downloadingKey) return;
    const key = `${session.cattleLiveSessionId}-${item.mediaId}`;
    setDownloadingKey(key);
    try {
      if (item.mediaType === 'PHOTO') {
        const blob = await getMediaBlob(session, item, 'images');
        const fileName =
          item.originalName || `live-photo-${item.mediaId}.${item.extension || 'jpg'}`;
        saveBlobAsFile(blob, fileName);
        toast.success('Photo download started');
      } else {
        const { blob, fileName } = await getVideoForDownload(session, item);
        saveBlobAsFile(blob, fileName);
        toast.success('MP4 video download started');
      }
    } catch (error) {
      console.error('[LiveVerificationTab] Download failed', error);
      toast.error(
        item.mediaType === 'PHOTO'
          ? 'Unable to download the photo'
          : 'Unable to convert/download the video',
      );
    } finally {
      setDownloadingKey(null);
    }
  };

  const downloadPhotosZip = async (session: LiveSessionSummary) => {
    const photos = (session.media || []).filter((item) => item.mediaType === 'PHOTO');
    if (!photos.length || downloadingKey) return;
    const key = `zip-photos-${session.cattleLiveSessionId}`;
    setDownloadingKey(key);
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      for (const item of photos) {
        const blob = await getMediaBlob(session, item, 'images');
        zip.file(
          item.originalName || `live-photo-${item.mediaId}.${item.extension || 'jpg'}`,
          blob,
        );
      }
      const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
      saveBlobAsFile(
        zipBlob,
        `live-photos-${session.sessionRef || session.cattleLiveSessionId}.zip`,
      );
      toast.success('Photos ZIP download started');
    } catch (error) {
      console.error('[LiveVerificationTab] Photos ZIP failed', error);
      toast.error('Unable to create the photos ZIP');
    } finally {
      setDownloadingKey(null);
    }
  };

  const downloadVideosZip = async (session: LiveSessionSummary) => {
    const recordings = (session.media || []).filter((item) => item.mediaType === 'RECORDING');
    if (!recordings.length || downloadingKey) return;
    const key = `zip-videos-${session.cattleLiveSessionId}`;
    setDownloadingKey(key);
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      for (const item of recordings) {
        const { blob, fileName } = await getVideoForDownload(session, item);
        zip.file(fileName, blob);
      }
      const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
      saveBlobAsFile(
        zipBlob,
        `live-videos-${session.sessionRef || session.cattleLiveSessionId}.zip`,
      );
      toast.success('Videos ZIP (MP4) download started');
    } catch (error) {
      console.error('[LiveVerificationTab] Videos ZIP failed', error);
      toast.error('Unable to create the videos ZIP (MP4 conversion failed)');
    } finally {
      setDownloadingKey(null);
    }
  };

  if (!LIVE_VERIFICATION_ENABLED) {
    return null;
  }

  if (!cattleIntimationGenId) {
    return (
      <div className="p-6 text-sm text-slate-600">
        Live verification needs a cattle claim id in the URL.
      </div>
    );
  }

  const openSessions = sessions.filter((session) =>
    ['CREATED', 'WAITING', 'ACTIVE'].includes(String(session.status).toUpperCase()),
  );
  const canCreate = openSessions.length === 0 && !readOnly;

  return (
    <div className="h-full w-full overflow-auto bg-[#f5f7fa] p-2.5">
      <div
        className="mx-auto overflow-hidden rounded-lg bg-white shadow-[0_3px_15px_rgba(0,0,0,0.1)]"
        style={{ maxWidth: '900px' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e0e0e0] bg-[#f8f9fa] px-4 py-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#2c3e50]">
              <Video className="h-5 w-5 text-blue-600" /> Live verification
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Generate a time-bound link, talk to the owner, capture photos and record the live video.
            </p>
          </div>
          <button
            onClick={loadSessions}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
            Refresh
          </button>
        </div>

        <div className="space-y-3 p-4">
      {errorMessage && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!readOnly && canCreate && (
        <LiveSessionLauncher
          cattleIntimationGenId={cattleIntimationGenId}
          claimType={claimType}
          companyGenId={companyGenId}
          referenceNo={referenceNo}
          insuredMobile={effectiveClaimMeta.insuredMobile}
          claimNo={effectiveClaimMeta.claimNo}
          onCreated={loadSessions}
        />
      )}

      {!readOnly && openSessions.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          An open live verification already exists for this claim. Share its link or revoke it before
          generating a new one.
        </div>
      )}

      {loading && sessions.length === 0 ? (
        <div className="flex items-center justify-center gap-2 py-10 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading live sessions...
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
          No live verification sessions yet.
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => {
            const status = String(session.status || '').toUpperCase();
            const isOpen = !LIVE_TERMINAL_STATUSES.includes(status);
            const expanded = expandedSessionId === session.cattleLiveSessionId;
            const photos = (session.media || []).filter((item) => item.mediaType === 'PHOTO');
            const recordings = (session.media || []).filter(
              (item) => item.mediaType === 'RECORDING',
            );
            const mediaLocationText = (item: LiveMediaItem): string => {
              const latitude = item.ownerLatitude ?? session.ownerLatitude;
              const longitude = item.ownerLongitude ?? session.ownerLongitude;
              if (latitude == null || longitude == null) return '-';
              return formatOwnerLocationValue({
                latitude,
                longitude,
                accuracy: item.ownerLocationAccuracy ?? session.ownerLocationAccuracy,
                capturedAt: item.ownerLocationDtm ?? session.ownerLocationDtm,
              });
            };

            return (
              <div
                key={session.cattleLiveSessionId}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${statusClasses(status)}`}
                  >
                    {statusLabel(status)}
                  </span>
                  <span className="text-sm font-semibold text-slate-800">
                    {session.sessionRef || `Session #${session.cattleLiveSessionId}`}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3 w-3" /> {formatDateTime(session.createdDtm)}
                  </span>
                  <span className="text-xs text-slate-500">
                    Expires {formatDateTime(session.expiresAt)}
                  </span>
                  {session.connectionStatus && (
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] uppercase text-slate-600">
                      {session.connectionStatus}
                    </span>
                  )}
                  <span className="text-xs text-slate-500">
                    Photos {session.photoCount || 0} · Recordings {session.recordingCount || 0}
                  </span>

                  <div className="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto">
                    {isOpen && !readOnly && session.inviteUrl && (
                      <button
                        onClick={() => copyInviteLink(session)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                      >
                        <Copy className="h-3.5 w-3.5" /> Copy link
                      </button>
                    )}
                    {isOpen && !readOnly && (
                      <button
                        onClick={() => openCall(session)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <Phone className="h-3.5 w-3.5" /> Join call
                      </button>
                    )}
                    {isOpen && !readOnly && (
                      <button
                        onClick={() => revokeSession(session)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
                      >
                        <ShieldOff className="h-3.5 w-3.5" /> Revoke link
                      </button>
                    )}
                    {isOpen && !readOnly && (
                      <button
                        onClick={() => endSession(session)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        <Square className="h-3.5 w-3.5" /> End
                      </button>
                    )}
                    <button
                      onClick={() =>
                        setExpandedSessionId(expanded ? null : session.cattleLiveSessionId)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
                    >
                      {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      Details
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 border-t border-slate-100 bg-slate-50 px-4 py-3 text-xs text-slate-600 sm:grid-cols-2">
                  <span>
                    <span className="text-slate-400">Created by:</span>{' '}
                    {session.createdBy || session.surveyorLoginId || '-'}
                  </span>
                  <span>
                    <span className="text-slate-400">Owner joined:</span>{' '}
                    {formatDateTime(session.ownerJoinedDtm)}
                  </span>
                  <span>
                    <span className="text-slate-400">Surveyor joined:</span>{' '}
                    {formatDateTime(session.surveyorJoinedDtm)}
                  </span>
                  <span>
                    <span className="text-slate-400">Duration:</span>{' '}
                    {formatDuration(session.durationSeconds)}
                  </span>
                  <span>
                    <span className="text-slate-400">End reason:</span>{' '}
                    {session.endReason || '-'}
                  </span>
                  <span className="break-words">
                    <span className="text-slate-400">Owner location:</span>{' '}
                    {session.ownerLatitude != null && session.ownerLongitude != null
                      ? formatOwnerLocationValue({
                          latitude: session.ownerLatitude,
                          longitude: session.ownerLongitude,
                          accuracy: session.ownerLocationAccuracy,
                          capturedAt: session.ownerLocationDtm,
                        })
                      : '-'}
                  </span>
                </div>

                {expanded && (
                  <div className="space-y-4 border-t border-slate-200 bg-slate-50/60 p-4">
                    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
                        <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700">
                          <Camera className="h-3.5 w-3.5 text-blue-600" /> Photos
                          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                            {photos.length}
                          </span>
                        </h4>
                        {photos.length > 0 && (
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => loadPhotos(session)}
                              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                            >
                              Load photos
                            </button>
                            <button
                              onClick={() => downloadPhotosZip(session)}
                              disabled={!!downloadingKey}
                              className="text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
                            >
                              {downloadingKey === `zip-photos-${session.cattleLiveSessionId}`
                                ? 'Preparing ZIP...'
                                : 'Download ZIP'}
                            </button>
                          </div>
                        )}
                      </div>
                      {photos.length === 0 ? (
                        <p className="px-3 py-5 text-center text-xs text-slate-500">
                          No photos captured.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2">
                          {photos.map((item, index) => {
                            const loadedUrl = (photoUrls[session.cattleLiveSessionId] || []).find(
                              (entry) => entry.item.mediaId === item.mediaId,
                            )?.url;
                            const key = `${session.cattleLiveSessionId}-${item.mediaId}`;
                            return (
                              <div
                                key={item.mediaId}
                                className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
                              >
                                <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-2.5 py-1.5 text-[10px] text-slate-500">
                                  <span className="font-semibold text-slate-700">
                                    Photo #{index + 1}
                                  </span>
                                  <button
                                    onClick={() => downloadMedia(session, item)}
                                    disabled={!!downloadingKey}
                                    className="font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
                                  >
                                    {downloadingKey === key ? 'Downloading...' : 'Download'}
                                  </button>
                                </div>
                                <div className="flex items-center justify-center bg-slate-100/70 p-2">
                                  {loadedUrl ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPhotoPreview({
                                          url: loadedUrl,
                                          name: item.originalName || 'Live photo',
                                          capturedDtm: item.capturedDtm,
                                        })
                                      }
                                      className="lv-photo-thumb flex cursor-zoom-in items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-100"
                                      title="Open photo preview"
                                    >
                                      <img
                                        src={loadedUrl}
                                        alt={item.originalName || 'Live photo'}
                                        className="h-full w-full object-contain"
                                      />
                                    </button>
                                  ) : (
                                    <span className="lv-photo-thumb inline-flex items-center justify-center rounded border border-dashed border-slate-200 bg-slate-50 text-[9px] text-slate-400">
                                      Preview not loaded
                                    </span>
                                  )}
                                </div>
                                <div className="space-y-0.5 px-2.5 py-2 text-[10px] leading-4 text-slate-600">
                                  <div>
                                    <span className="text-slate-400">Captured Date &amp; Time:</span>{' '}
                                    {formatDateTime(item.capturedDtm)}
                                  </div>
                                  <div
                                    className="break-words"
                                    title={mediaLocationText(item)}
                                  >
                                    <span className="text-slate-400">Owner Location:</span>{' '}
                                    {mediaLocationText(item)}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                    <span
                                      className="min-w-0 max-w-full truncate"
                                      title={item.originalName}
                                    >
                                      <span className="text-slate-400">File:</span>{' '}
                                      {item.originalName || '-'}
                                    </span>
                                    <span className="text-slate-300">·</span>
                                    <span className="shrink-0 text-slate-500">
                                      {formatFileSize(item.sizeBytes)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </section>

                    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
                        <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700">
                          <PlayCircle className="h-3.5 w-3.5 text-blue-600" /> Recordings
                          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                            {recordings.length}
                          </span>
                        </h4>
                        {recordings.length > 0 && (
                          <button
                            onClick={() => downloadVideosZip(session)}
                            disabled={!!downloadingKey}
                            className="text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
                          >
                            {downloadingKey === `zip-videos-${session.cattleLiveSessionId}`
                              ? 'Preparing ZIP...'
                              : 'Download ZIP (MP4)'}
                          </button>
                        )}
                      </div>
                      {recordings.length === 0 ? (
                        <p className="px-3 py-5 text-center text-xs text-slate-500">
                          No recordings uploaded.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                            <thead>
                              <tr className="border-b border-slate-200 bg-slate-50/80 text-[10px] uppercase tracking-wide text-slate-500">
                                <th className="w-10 px-3 py-2 font-semibold">#</th>
                                <th className="px-3 py-2 font-semibold">Segment</th>
                                <th className="px-3 py-2 font-semibold">Duration</th>
                                <th className="px-3 py-2 font-semibold">Captured Date &amp; Time</th>
                                <th className="px-3 py-2 font-semibold">Owner Location</th>
                                <th className="px-3 py-2 font-semibold">File</th>
                                <th className="px-3 py-2 text-right font-semibold">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {recordings.map((item, index) => {
                                const loadedUrl = recordingUrls[item.fileUuid];
                                const key = `${session.cattleLiveSessionId}-${item.mediaId}`;
                                return (
                                  <React.Fragment key={item.mediaId}>
                                    <tr className="align-middle hover:bg-slate-50/60">
                                      <td className="px-3 py-2 text-slate-500">{index + 1}</td>
                                      <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-700">
                                        Segment {item.segmentNo ?? '-'}
                                      </td>
                                      <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                                        {formatDuration(item.durationSeconds)}
                                      </td>
                                      <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                                        {formatDateTime(item.capturedDtm)}
                                      </td>
                                      <td
                                        className="max-w-[170px] break-words px-3 py-2 text-slate-600"
                                        title={mediaLocationText(item)}
                                      >
                                        {mediaLocationText(item)}
                                      </td>
                                      <td
                                        className="max-w-[140px] px-3 py-2 text-slate-600"
                                        title={item.originalName}
                                      >
                                        <span className="block truncate">{item.originalName || '-'}</span>
                                      </td>
                                      <td className="whitespace-nowrap px-3 py-2 text-right">
                                        <div className="inline-flex items-center gap-2">
                                          <button
                                            onClick={() => loadRecording(session, item)}
                                            className="font-semibold text-blue-600 hover:text-blue-700"
                                          >
                                            Load player
                                          </button>
                                          <button
                                            onClick={() => downloadMedia(session, item)}
                                            disabled={!!downloadingKey}
                                            className="font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
                                          >
                                            {downloadingKey === key ? 'Preparing MP4...' : 'Download MP4'}
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                    {loadedUrl && (
                                      <tr>
                                        <td colSpan={7} className="bg-slate-50 px-3 py-3">
                                          <div className="flex flex-col items-center gap-1.5">
                                            <div
                                              className="overflow-hidden rounded-lg border border-slate-300 bg-black shadow-sm"
                                              style={{
                                                width: `min(100%, ${LIVE_MEDIA_PREVIEW_MAX_PX}px)`,
                                                maxHeight: LIVE_MEDIA_PREVIEW_MAX_PX,
                                              }}
                                            >
                                              <div className="flex aspect-video w-full items-center justify-center bg-black">
                                                <video
                                                  controls
                                                  preload="metadata"
                                                  src={loadedUrl || undefined}
                                                  className="h-full w-full object-contain"
                                                />
                                              </div>
                                            </div>
                                            <span className="text-[10px] text-slate-500">
                                              Segment {item.segmentNo ?? '-'} ·{' '}
                                              {formatDuration(item.durationSeconds)} ·{' '}
                                              {formatDateTime(item.capturedDtm)}
                                            </span>
                                          </div>
                                        </td>
                                      </tr>
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </section>

                    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                      <div className="border-b border-slate-200 bg-slate-50 px-3 py-2">
                        <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                          Audit timeline
                        </h4>
                      </div>
                      {(session.events || []).length === 0 ? (
                        <p className="px-3 py-5 text-center text-xs text-slate-500">
                          No events recorded.
                        </p>
                      ) : (
                        <div className="lv-audit-scroll">
                          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                            <thead className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur">
                              <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wide text-slate-500">
                                <th className="px-3 py-2 font-semibold">Date &amp; Time</th>
                                <th className="px-3 py-2 font-semibold">Event</th>
                                <th className="px-3 py-2 font-semibold">Actor</th>
                                <th className="px-3 py-2 font-semibold">Details</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {(session.events || []).map((event: LiveSessionEvent) => (
                                <tr key={event.eventId} className="align-top">
                                  <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                                    {formatDateTime(event.eventDtm)}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-800">
                                    {event.eventType}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                                    {event.actor || '-'}
                                  </td>
                                  <td className="px-3 py-2 text-slate-500">
                                    <span className="break-all">{event.details || '-'}</span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </section>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
        </div>
      </div>

      {photoPreview && (
        <div
          className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPhotoPreview(null)}
        >
          <div
            className="relative flex flex-col items-center gap-2 rounded-xl border border-slate-600 bg-slate-900 p-3 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPhotoPreview(null)}
              className="absolute -right-3 -top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white shadow-lg"
              title="Close preview"
            >
              <X className="h-4 w-4" />
            </button>
            <div
              className="flex items-center justify-center overflow-hidden rounded-lg bg-black"
              style={{
                width: `min(${LIVE_MEDIA_PREVIEW_MAX_PX}px, 86vw)`,
                height: `min(${LIVE_MEDIA_PREVIEW_MAX_PX}px, 70vh)`,
              }}
            >
              <img
                src={photoPreview.url}
                alt={photoPreview.name}
                className="block h-auto w-auto max-h-full max-w-full object-contain"
              />
            </div>
            <div className="flex w-full max-w-full items-center justify-between gap-3 px-1 text-xs text-slate-300">
              <span className="min-w-0 truncate" title={photoPreview.name}>
                {photoPreview.name}
              </span>
              <span className="shrink-0">{formatDateTime(photoPreview.capturedDtm)}</span>
            </div>
          </div>
        </div>
      )}

      {callSession && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950 text-white">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          }
        >
          <LiveCallView
            session={callSession}
            companyGenId={companyGenId}
            companyName={companyName}
            onClose={() => {
              setCallSession(null);
              loadSessions();
            }}
            onEnded={() => {
              setCallSession(null);
              loadSessions();
            }}
          />
        </Suspense>
      )}
    </div>
  );
}

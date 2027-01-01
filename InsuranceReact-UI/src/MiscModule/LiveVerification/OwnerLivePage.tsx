import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  Loader2,
  MapPin,
  Mic,
  PhoneOff,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  SwitchCamera,
  Video,
} from 'lucide-react';
import { Room, RoomEvent, Track } from 'livekit-client';
import { miscLiveVerificationService } from '../services/misc-live-verification-service';
import type { LiveInviteData } from '../services/misc-live-verification-service';
import { LIVE_OWNER_LOCATION_TOPIC, LIVE_TERMINAL_STATUSES, statusLabel } from './config';
import { AudioLevelMeter } from './AudioLevelMeter';
import {
  formatOwnerLocationValue,
  normalizeOwnerLocation,
  type OwnerLocation,
} from './recording/evidenceOverlay';

type Stage = 'loading' | 'invalid' | 'terminal' | 'ready' | 'joining' | 'live' | 'error';

const TERMINAL_MESSAGES: Record<string, string> = {
  ENDED: 'This live verification has ended. Please contact the surveyor if you need anything else.',
  EXPIRED: 'This invite link has expired. Please ask the surveyor for a new link.',
  REVOKED: 'This invite link was cancelled by the surveyor. Please ask for a new link.',
};

const SITE_PERMISSION_HELP =
  'To allow access: click the icon at the left of the address bar (lock / site controls) -> Site settings -> set Camera and Microphone to Allow, then click Retry. ' +
  'Also check Windows Settings -> Privacy & security -> Camera / Microphone -> allow desktop apps. ' +
  'If you are not sure what is blocked, open this link in an incognito window for a fresh permission prompt.';

const LOCATION_PERMISSION_HELP =
  'To allow location access: click the icon at the left of the address bar (lock / site controls) -> Site settings -> Location -> Allow, ' +
  'turn on GPS / Location services on your phone or computer, then click Retry. ' +
  'Owner location is required so it can be recorded on the verification photos and video.';

const makeMediaError = (name: string, message: string): Error => {
  const error = new Error(message);
  error.name = name;
  return error;
};

/**
 * Requests camera/microphone access from the browser with explicit diagnostics.
 * Calling getUserMedia is what triggers the browser permission popup; if the
 * browser already has a "Block" stored for this origin it will reject silently,
 * so we surface the exact permission state and how to reset it.
 */
const requestMediaPermission = async (): Promise<{ hasAudio: boolean; states: string }> => {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    const origin = window.location.origin;
    throw makeMediaError(
      'NoMediaDevices',
      `Camera and microphone are blocked on ${origin} because it is not a secure origin.\n\n` +
        'On this machine open http://localhost:3000 instead. ' +
        `From another device use HTTPS, or on desktop Chrome open chrome://flags/#unsafely-treat-insecure-origin-as-secure, add ${origin}, enable it, relaunch Chrome, then reload this link.`,
    );
  }

  let cameraState = 'unknown';
  let microphoneState = 'unknown';
  try {
    if (navigator.permissions?.query) {
      const camera = await navigator.permissions
        .query({ name: 'camera' as PermissionName })
        .catch(() => null);
      const microphone = await navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .catch(() => null);
      cameraState = camera?.state || 'unknown';
      microphoneState = microphone?.state || 'unknown';
    }
  } catch {
    // Permissions API is not available in every browser; getUserMedia below is authoritative.
  }

  const states = `camera=${cameraState}, microphone=${microphoneState}`;
  if (cameraState === 'denied' || microphoneState === 'denied') {
    const blocked = [
      cameraState === 'denied' ? 'camera' : '',
      microphoneState === 'denied' ? 'microphone' : '',
    ]
      .filter(Boolean)
      .join(' and ');
    throw makeMediaError(
      'PermissionsBlocked',
      `This browser has blocked ${blocked} access for this site, so it will not show a permission popup.\n\n${SITE_PERMISSION_HELP}`,
    );
  }

  let hasVideo = true;
  let hasAudio = true;
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    if (devices.length > 0) {
      const kinds = new Set(devices.map((device) => device.kind));
      hasVideo = kinds.has('videoinput');
      hasAudio = kinds.has('audioinput');
    }
  } catch {
    // Fall through to getUserMedia which reports the real device error.
  }

  if (!hasVideo) {
    throw makeMediaError(
      'NoCamera',
      'No camera was detected on this device. Connect a webcam, then click Retry.',
    );
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: hasAudio,
    });
    stream.getTracks().forEach((track) => track.stop());
    return { hasAudio, states };
  } catch (error) {
    const name = error instanceof Error ? error.name : 'MediaError';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      throw makeMediaError(
        name,
        `Camera/microphone permission was denied or blocked.\n\n${SITE_PERMISSION_HELP}`,
      );
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      throw makeMediaError(
        name,
        'No matching camera or microphone was found. Connect the device, then click Retry.',
      );
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      throw makeMediaError(
        name,
        'The camera or microphone is busy in another application or blocked by Windows privacy settings. Close other camera apps (Teams/Zoom/other browser tabs), check Windows Settings -> Privacy & security -> Camera / Microphone, then click Retry.',
      );
    }
    if (name === 'SecurityError') {
      throw makeMediaError(
        name,
        'Camera access requires a secure page (http://localhost or https://).',
      );
    }
    throw makeMediaError(
      name,
      'Unable to open the camera/microphone. Check browser permissions, then click Retry.',
    );
  }
};

const requestOwnerLocation = (): Promise<OwnerLocation> =>
  new Promise((resolve, reject) => {
    if (!window.isSecureContext) {
      reject(
        makeMediaError(
          'LocationInsecure',
          'Location access requires a secure HTTPS page. Open this invite link using https:// and try again.',
        ),
      );
      return;
    }
    if (!navigator.geolocation?.getCurrentPosition) {
      reject(
        makeMediaError(
          'NoGeolocation',
          `This browser does not support location capture.\n\n${LOCATION_PERMISSION_HELP}`,
        ),
      );
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = normalizeOwnerLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          capturedAt: new Date(position.timestamp || Date.now()).toISOString(),
        });
        if (!location) {
          reject(
            makeMediaError(
              'InvalidLocation',
              'Unable to read a valid GPS location. Turn on location services and click Retry.',
            ),
          );
          return;
        }
        resolve(location);
      },
      (geoError) => {
        if (geoError?.code === 1) {
          reject(
            makeMediaError(
              'LocationPermissionDenied',
              `Location permission was denied. Location capture is required for live verification.\n\n${LOCATION_PERMISSION_HELP}`,
            ),
          );
        } else if (geoError?.code === 2) {
          reject(
            makeMediaError(
              'LocationUnavailable',
              'Your location could not be determined. Turn on GPS / Location services, move to an open area and click Retry.',
            ),
          );
        } else if (geoError?.code === 3) {
          reject(
            makeMediaError(
              'LocationTimeout',
              'Location request timed out. Turn on GPS / Location services and click Retry.',
            ),
          );
        } else {
          reject(
            makeMediaError(
              'LocationError',
              `Unable to capture your location. Check location services and click Retry.\n\n${LOCATION_PERMISSION_HELP}`,
            ),
          );
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  });

export default function OwnerLivePage() {
  const { token } = useParams<{ token: string }>();
  const [stage, setStage] = useState<Stage>('loading');
  const [invite, setInvite] = useState<LiveInviteData | null>(null);
  const [consent, setConsent] = useState(true);
  const [ownerLocation, setOwnerLocation] = useState<OwnerLocation | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<string | null>(null);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraDevices, setCameraDevices] = useState<MediaDeviceInfo[]>([]);
  const [flipping, setFlipping] = useState(false);
  const [localMicTrack, setLocalMicTrack] = useState<MediaStreamTrack | null>(null);

  const roomRef = useRef<Room | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteAudioContainerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Stage>('loading');
  const startInFlightRef = useRef(false);
  const ownerLocationRef = useRef<OwnerLocation | null>(null);
  const lastLocationPersistRef = useRef(0);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  useEffect(() => {
    ownerLocationRef.current = ownerLocation;
  }, [ownerLocation]);

  const publishOwnerLocation = useCallback((location: OwnerLocation) => {
    const room = roomRef.current;
    if (!room) return;
    try {
      const payload = new TextEncoder().encode(JSON.stringify(location));
      room.localParticipant
        .publishData(payload, { reliable: true, topic: LIVE_OWNER_LOCATION_TOPIC })
        .catch(() => undefined);
    } catch {
      // Data channel failures must not interrupt the call.
    }
  }, []);

  const persistOwnerLocation = useCallback(
    (location: OwnerLocation) => {
      if (!token) return;
      const now = Date.now();
      if (now - lastLocationPersistRef.current < 15000) return;
      lastLocationPersistRef.current = now;
      miscLiveVerificationService
        .updateOwnerLocation(token, {
          latitude: location.latitude,
          longitude: location.longitude,
          locationAccuracy: location.accuracy ?? null,
          locationCapturedDtm: location.capturedAt || new Date().toISOString(),
        })
        .catch(() => undefined);
    },
    [token],
  );

  const loadInvite = useCallback(async () => {
    if (!token) {
      setStage('invalid');
      return;
    }
    try {
      const response = await miscLiveVerificationService.getInvite(token);
      if (response.httpStatus !== 'OK' || !response.data) {
        setErrorMessage(response.message || 'This invite link is not valid.');
        setStage('invalid');
        return;
      }
      setInvite(response.data);
      if (LIVE_TERMINAL_STATUSES.includes(String(response.data.status).toUpperCase())) {
        setStage('terminal');
      } else if (stageRef.current === 'loading') {
        setStage('ready');
      }
    } catch (error) {
      console.error(
        '[OwnerLivePage] Unable to load invite',
        error instanceof Error ? error.message : 'unknown error',
      );
      setErrorMessage('Unable to open this link. Please check your connection and try again.');
      setStage('invalid');
    }
  }, [token]);

  useEffect(() => {
    loadInvite();
  }, [loadInvite]);

  useEffect(() => {
    const updateOrientation = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    updateOrientation();
    window.addEventListener('resize', updateOrientation);
    window.addEventListener('orientationchange', updateOrientation);
    return () => {
      window.removeEventListener('resize', updateOrientation);
      window.removeEventListener('orientationchange', updateOrientation);
    };
  }, []);

  // Poll the invite so the owner sees when the surveyor ends or revokes it.
  useEffect(() => {
    if (!token) return;
    const interval = window.setInterval(async () => {
      if (stageRef.current !== 'ready' && stageRef.current !== 'joining' && stageRef.current !== 'live') {
        return;
      }
      try {
        const response = await miscLiveVerificationService.getInvite(token);
        if (response.httpStatus === 'OK' && response.data) {
          setInvite(response.data);
          if (LIVE_TERMINAL_STATUSES.includes(String(response.data.status).toUpperCase())) {
            const room = roomRef.current;
            roomRef.current = null;
            stageRef.current = 'terminal';
            setStage('terminal');
            try {
              await room?.disconnect();
            } catch {
              // ignore
            }
          }
        }
      } catch {
        // keep the call alive on transient polling failures
      }
    }, 15000);
    return () => window.clearInterval(interval);
  }, [token]);

  const attachPlayerEvents = useCallback((room: Room) => {
    room.on(RoomEvent.TrackSubscribed, (track) => {
      if (track.kind === Track.Kind.Audio) {
        const element = track.attach();
        element.autoplay = true;
        element.setAttribute('playsinline', 'true');
        remoteAudioContainerRef.current?.appendChild(element);
        const playPromise = element.play?.();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => setAudioBlocked(true));
        }
      }
    });

    room.on(RoomEvent.TrackUnsubscribed, (track) => {
      track.detach().forEach((element) => element.remove());
    });

    room.on(RoomEvent.LocalTrackPublished, (publication) => {
      if (publication.track?.kind === Track.Kind.Video && localVideoRef.current) {
        publication.track.attach(localVideoRef.current);
        const playPromise = localVideoRef.current.play?.();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => undefined);
        }
      }
    });

    room.on(RoomEvent.Disconnected, () => {
      if (stageRef.current === 'live' || stageRef.current === 'joining') {
        stageRef.current = 'ready';
        setStage('ready');
        setErrorMessage(null);
      }
    });

    room.on(RoomEvent.Reconnecting, () => {
      setErrorMessage('Reconnecting...');
    });

    room.on(RoomEvent.Reconnected, () => {
      setErrorMessage(null);
    });
  }, []);

  const startLive = useCallback(async () => {
    if (!token || !consent || startInFlightRef.current) return;
    startInFlightRef.current = true;
    setErrorMessage(null);
    setErrorCode(null);
    setPermissionStatus(null);
    stageRef.current = 'joining';
    setStage('joining');

    const previousRoom = roomRef.current;
    roomRef.current = null;
    try {
      await previousRoom?.disconnect();
    } catch {
      // ignore
    }

    try {
      // Preflight permissions before the backend marks the owner as joined, so a
      // denied camera/mic leaves the session in CREATED/WAITING.
      try {
        const permission = await requestMediaPermission();
        setPermissionStatus(permission.states);
        if (!permission.hasAudio) {
          setMicEnabled(false);
        }
      } catch (permissionError) {
        const code = permissionError instanceof Error ? permissionError.name : 'MediaError';
        setErrorCode(code);
        setErrorMessage(
          permissionError instanceof Error
            ? permissionError.message
            : 'Camera and microphone permission is required.',
        );
        setStage('error');
        return;
      }

      let acquiredLocation: OwnerLocation;
      try {
        acquiredLocation = await requestOwnerLocation();
        ownerLocationRef.current = acquiredLocation;
        lastLocationPersistRef.current = Date.now();
        setOwnerLocation(acquiredLocation);
        setPermissionStatus((previous) =>
          previous ? `${previous}, location=acquired` : 'location=acquired',
        );
      } catch (locationError) {
        const code = locationError instanceof Error ? locationError.name : 'LocationError';
        setErrorCode(code);
        setErrorMessage(
          locationError instanceof Error
            ? locationError.message
            : `Location access is required for live verification.\n\n${LOCATION_PERMISSION_HELP}`,
        );
        setStage('error');
        return;
      }

      const response = await miscLiveVerificationService.joinInvite(token, {
        consent: true,
        userAgent: navigator.userAgent,
        latitude: acquiredLocation.latitude,
        longitude: acquiredLocation.longitude,
        locationAccuracy: acquiredLocation.accuracy ?? undefined,
        locationCapturedDtm: acquiredLocation.capturedAt || new Date().toISOString(),
      });

      if (response.httpStatus !== 'OK' || !response.data?.livekitToken) {
        setErrorMessage(response.message || 'Unable to start the live session.');
        setStage('error');
        return;
      }

      const room = new Room({ adaptiveStream: true, dynacast: true });
      roomRef.current = room;
      attachPlayerEvents(room);

      await room.connect(response.data.livekitUrl, response.data.livekitToken);

      try {
        await room.startAudio();
      } catch {
        setAudioBlocked(true);
      }

      try {
        await room.localParticipant.setCameraEnabled(true, {
          facingMode: 'environment',
          resolution: { width: 1280, height: 720, frameRate: 24 },
        } as any);
      } catch (cameraError) {
        try {
          await room.localParticipant.setCameraEnabled(true);
        } catch (fallbackError) {
          console.error('[OwnerLivePage] Camera could not be enabled', fallbackError);
          setErrorCode('CameraEnableFailed');
          setErrorMessage(`Camera permission is required.\n\n${SITE_PERMISSION_HELP}`);
          await room.disconnect();
          roomRef.current = null;
          setStage('error');
          return;
        }
        console.warn('[OwnerLivePage] Rear camera unavailable, using default camera', cameraError);
      }

      try {
        await room.localParticipant.setMicrophoneEnabled(true);
        setMicEnabled(true);
        const microphonePublication = room.localParticipant.getTrackPublication(
          Track.Source.Microphone,
        );
        setLocalMicTrack(microphonePublication?.track?.mediaStreamTrack || null);
      } catch (microphoneError) {
        console.warn('[OwnerLivePage] Microphone permission denied', microphoneError);
        setMicEnabled(false);
        setLocalMicTrack(null);
      }

      const cameraPublication = room.localParticipant.getTrackPublication(Track.Source.Camera);
      if (cameraPublication?.track && localVideoRef.current) {
        cameraPublication.track.attach(localVideoRef.current);
        const playPromise = localVideoRef.current.play?.();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => undefined);
        }
      }

      publishOwnerLocation(ownerLocationRef.current || acquiredLocation);

      // Prefer landscape presentation on mobile; browsers that require
      // fullscreen for orientation lock reject silently here.
      try {
        const orientation: any = (window.screen as any)?.orientation;
        if (orientation?.lock) {
          await orientation.lock('landscape');
        }
      } catch {
        // Orientation lock not available; the recording canvas still forces
        // horizontal 16:9 output and the owner sees a rotate hint in portrait.
      }

      setStage('live');
      setCallSeconds(0);
    } catch (error) {
      console.error(
        '[OwnerLivePage] Unable to join live session',
        error instanceof Error ? error.message : 'unknown error',
      );
      setErrorCode(error instanceof Error ? error.name : 'JoinError');
      setErrorMessage(
        'Could not connect to the live session. Please check your network and try again.',
      );
      setStage('error');
    } finally {
      startInFlightRef.current = false;
    }
  }, [attachPlayerEvents, consent, publishOwnerLocation, token]);

  useEffect(() => {
    if (stage !== 'live') return;
    const interval = window.setInterval(() => setCallSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, [stage]);

  // Keep the owner location fresh while live and relay updates to the
  // surveyor over the LiveKit data channel and to the backend audit record.
  useEffect(() => {
    if (stage !== 'live') return;
    if (!navigator.geolocation?.watchPosition) return;
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const location = normalizeOwnerLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          capturedAt: new Date(position.timestamp || Date.now()).toISOString(),
        });
        if (!location) return;
        ownerLocationRef.current = location;
        setOwnerLocation(location);
        publishOwnerLocation(location);
        persistOwnerLocation(location);
      },
      (geoError) => {
        console.warn('[OwnerLivePage] Location watch failed', geoError?.code);
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 },
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [stage, persistOwnerLocation, publishOwnerLocation]);

  // The <video> element only exists after the stage switches to 'live', so the
  // local camera track must be attached after that render. Attaching earlier
  // leaves the preview black because the ref is still null.
  useEffect(() => {
    if (stage !== 'live') return;
    const video = localVideoRef.current;
    const room = roomRef.current;
    if (!video || !room) return;

    const publication = room.localParticipant.getTrackPublication(Track.Source.Camera);
    if (publication?.track) {
      publication.track.attach(video);
      const playPromise = video.play?.();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => undefined);
      }
    }

    let cancelled = false;
    navigator.mediaDevices
      .enumerateDevices()
      .then((devices) => {
        if (!cancelled) {
          setCameraDevices(devices.filter((device) => device.kind === 'videoinput'));
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [stage]);

  const flipCamera = useCallback(async () => {
    const room = roomRef.current;
    if (!room || flipping) return;

    let cameras = cameraDevices;
    if (cameras.length < 2) {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        cameras = devices.filter((device) => device.kind === 'videoinput');
        setCameraDevices(cameras);
      } catch {
        // fall through to the message below
      }
    }

    if (cameras.length < 2) {
      setErrorMessage('Only one camera was found on this device.');
      return;
    }

    const publication = room.localParticipant.getTrackPublication(Track.Source.Camera);
    const currentDeviceId = publication?.track?.mediaStreamTrack.getSettings().deviceId;
    const currentIndex = Math.max(
      0,
      cameras.findIndex((camera) => camera.deviceId === currentDeviceId),
    );
    const nextCamera = cameras[(currentIndex + 1) % cameras.length];

    setFlipping(true);
    setErrorMessage(null);
    try {
      await room.localParticipant.switchActiveDevice('videoinput', nextCamera.deviceId);
      window.setTimeout(() => {
        const video = localVideoRef.current;
        const latest = room.localParticipant.getTrackPublication(Track.Source.Camera);
        if (video && latest?.track) {
          latest.track.attach(video);
          const playPromise = video.play?.();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => undefined);
          }
        }
      }, 200);
    } catch (error) {
      console.error('[OwnerLivePage] Unable to flip camera', error);
      setErrorMessage('Unable to switch camera. Please try again.');
    } finally {
      setFlipping(false);
    }
  }, [cameraDevices, flipping]);

  useEffect(
    () => () => {
      const room = roomRef.current;
      roomRef.current = null;
      try {
        room?.disconnect();
      } catch {
        // ignore
      }
    },
    [],
  );

  const leaveCall = useCallback(async () => {
    const room = roomRef.current;
    roomRef.current = null;
    try {
      await room?.disconnect();
    } catch {
      // ignore
    }
    stageRef.current = 'ready';
    setStage('ready');
    setErrorMessage(null);
    setLocalMicTrack(null);
  }, []);

  const toggleMicrophone = useCallback(async () => {
    const room = roomRef.current;
    if (!room) return;
    const next = !micEnabled;
    try {
      await room.localParticipant.setMicrophoneEnabled(next);
      setMicEnabled(next);
      const microphonePublication = room.localParticipant.getTrackPublication(
        Track.Source.Microphone,
      );
      setLocalMicTrack(next ? microphonePublication?.track?.mediaStreamTrack || null : null);
    } catch (error) {
      console.warn('[OwnerLivePage] Unable to toggle microphone', error);
    }
  }, [micEnabled]);

  const minutes = String(Math.floor(callSeconds / 60)).padStart(2, '0');
  const seconds = String(callSeconds % 60).padStart(2, '0');
  const claim = invite?.claimSummary;
  const isCellular = ((navigator as any).connection?.type || '') === 'cellular';

  const renderBody = () => {
    if (stage === 'loading') {
      return (
        <div className="flex flex-col items-center gap-3 py-16 text-slate-600">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p>Opening secure verification link...</p>
        </div>
      );
    }

    if (stage === 'invalid' || stage === 'error') {
      return (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <AlertTriangle className="h-10 w-10 text-amber-500" />
          <p
            className="max-w-sm whitespace-pre-line text-sm leading-relaxed text-slate-700"
            style={{ whiteSpace: 'pre-line' }}
          >
            {errorMessage || 'This invite link is not valid.'}
          </p>
          {(errorCode || permissionStatus) && (
            <p className="text-[11px] text-slate-400">
              {errorCode ? `Browser result: ${errorCode}` : ''}
              {errorCode && permissionStatus ? ' · ' : ''}
              {permissionStatus ? `Permission: ${permissionStatus}` : ''}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            {stage === 'error' && consent && token ? (
              <button
                onClick={() => startLive()}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-white"
              >
                <RefreshCw className="h-4 w-4" /> Retry
              </button>
            ) : (
              <button
                onClick={() => {
                  stageRef.current = 'loading';
                  setStage('loading');
                  loadInvite();
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-white"
              >
                <RefreshCw className="h-4 w-4" /> Try again
              </button>
            )}
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    if (stage === 'terminal') {
      const status = String(invite?.status || '').toUpperCase();
      return (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <ShieldCheck className="h-10 w-10 text-slate-400" />
          <h2 className="text-lg font-semibold text-slate-800">{statusLabel(status)}</h2>
          <p className="max-w-sm text-slate-600">
            {TERMINAL_MESSAGES[status] ||
              'This live verification is no longer available. Please contact the surveyor.'}
          </p>
        </div>
      );
    }

    if (stage === 'live') {
      return (
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-xl bg-black">
            <video
              ref={localVideoRef}
              className="h-64 w-full object-cover"
              autoPlay
              muted
              playsInline
            />
            <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
              This session is being recorded
            </div>
            <div className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 font-mono text-xs text-white">
              {minutes}:{seconds}
            </div>
            <div
              className="absolute bottom-3 left-3 max-w-[70%] truncate rounded-full bg-black/60 px-3 py-1 text-[11px] text-white"
              title={formatOwnerLocationValue(ownerLocation)}
            >
              <MapPin className="mr-1 inline h-3 w-3" />
              {formatOwnerLocationValue(ownerLocation)}
            </div>
            {cameraDevices.length > 1 && (
              <button
                type="button"
                onClick={flipCamera}
                disabled={flipping}
                title="Switch between front and back camera"
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
              >
                <SwitchCamera className="h-4 w-4" />
                {flipping ? 'Switching...' : 'Flip camera'}
              </button>
            )}
          </div>
          <div ref={remoteAudioContainerRef} className="hidden" />
          {errorMessage && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-800">
              {errorMessage}
            </div>
          )}
          {audioBlocked && (
            <button
              onClick={() => {
                roomRef.current?.startAudio().then(() => setAudioBlocked(false));
              }}
              className="w-full rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-800"
            >
              Tap to enable call audio
            </button>
          )}
          {!micEnabled && (
            <p className="rounded-lg bg-amber-50 px-4 py-2 text-xs text-amber-800">
              Microphone access is off. The surveyor can see the video, but your voice will not be
              recorded.
            </p>
          )}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2">
            <span className="text-xs font-medium text-slate-600">Voice capture</span>
            <AudioLevelMeter
              track={micEnabled ? localMicTrack : null}
              label={micEnabled ? 'Voice captured' : 'Muted'}
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={toggleMicrophone}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold ${
                micEnabled ? 'bg-slate-200 text-slate-800' : 'bg-slate-800 text-white'
              }`}
            >
              <Mic className="h-5 w-5" /> {micEnabled ? 'Mute' : 'Unmute'}
            </button>
            <button
              onClick={leaveCall}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 font-semibold text-white"
            >
              <PhoneOff className="h-5 w-5" /> Leave
            </button>
          </div>
          <p className="text-center text-xs text-slate-500">
            Keep this page open. If the connection drops, tap Start again to rejoin.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Claim summary
          </h2>
          <dl className="grid grid-cols-1 gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Claim No</dt>
              <dd className="text-right font-medium text-slate-800">{claim?.claimNo || '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Policy No</dt>
              <dd className="text-right font-medium text-slate-800">{claim?.policyNo || '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Animal / Asset</dt>
              <dd className="text-right font-medium text-slate-800">{claim?.assetDetail || '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Insured</dt>
              <dd className="text-right font-medium text-slate-800">{claim?.insuredName || '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Surveyor</dt>
              <dd className="text-right font-medium text-slate-800">
                {invite?.surveyorName || '-'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          <div className="mb-2 flex items-center gap-2 font-semibold">
            <Video className="h-4 w-4" /> Live video verification
          </div>
          <ul className="list-disc space-y-1 pl-5">
            {(invite?.instructions || []).map((instruction) => (
              <li key={instruction}>{instruction}</li>
            ))}
          </ul>
          {invite?.expiresAt && (
            <p className="mt-2 text-xs text-blue-700">
              Link valid until {new Date(invite.expiresAt).toLocaleString()}
            </p>
          )}
          <p className="mt-2 flex items-start gap-1.5 text-xs text-blue-700">
            <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
            Your device location (GPS) is captured when you start and recorded with the date and time on
            the verification photos and video.
          </p>
        </div>

        {isCellular && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800">
            You appear to be on mobile data. A live video call can use significant data; connect to
            Wi-Fi if possible.
          </div>
        )}

        <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-0.5 h-5 w-5 rounded border-slate-300"
          />
          <span>
            I agree to a live video verification of the animal and understand that my device
            location (GPS), video, audio and the date/time of capture will be recorded and stored
            with the claim.
          </span>
        </label>

        {errorMessage && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {errorMessage}
          </div>
        )}

        <button
          onClick={startLive}
          disabled={!consent || stage === 'joining'}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-4 text-lg font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {stage === 'joining' ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" /> Connecting...
            </>
          ) : (
            <>
              <Camera className="h-5 w-5" /> Start live verification
            </>
          )}
        </button>

        <p className="text-center text-xs text-slate-500">
          By starting, you allow this page to use your camera and microphone. Keep this page open
          during the call.
        </p>
      </div>
    );
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-slate-100 px-4 py-10">
        <div className="mx-auto max-w-md rounded-2xl bg-white p-6 shadow-lg">
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <AlertTriangle className="h-10 w-10 text-amber-500" />
            <p className="text-slate-700">This invite link is not valid.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6">
      {isPortrait && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 20000,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#ffffff',
            color: '#0f172a',
            padding: '0 24px',
            textAlign: 'center',
          }}
        >
          <Smartphone style={{ color: '#2563eb', width: 64, height: 64, marginBottom: 16, transform: 'rotate(90deg)' }} />
          <h2 style={{ color: '#0f172a', fontSize: 20, fontWeight: 600, marginBottom: 8 }}>
            Rotate your device to landscape
          </h2>
          <p style={{ color: '#1d4ed8', fontSize: 14, maxWidth: 320, lineHeight: 1.5 }}>
            Live Verification works only in landscape (horizontal) view. Turn your phone sideways
            to continue the session.
          </p>
        </div>
      )}
      <div className="mx-auto max-w-md">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              SurveyMaster
            </p>
            <h1 className="text-xl font-bold text-slate-900">Live verification</h1>
          </div>
          <div className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow">
            {statusLabel(invite?.status)}
          </div>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-lg">{renderBody()}</div>
        <p className="mt-4 text-center text-[11px] text-slate-400">
          Secure, time-bound link. Do not forward it to anyone else.
        </p>
      </div>
    </div>
  );
}

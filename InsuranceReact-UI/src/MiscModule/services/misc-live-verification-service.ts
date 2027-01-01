import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { miscLiveVerificationRoutes } from '../api-constants/routes/miscLiveVerificationRoutes';

// ============================================================================
// Types
// ============================================================================

export interface LiveMediaItem {
  mediaId: number;
  mediaType: 'PHOTO' | 'RECORDING' | string;
  referenceNo?: string;
  fileUuid: string;
  originalName?: string;
  extension?: string;
  uploadType?: string;
  sizeBytes?: number;
  sha256?: string;
  capturedDtm?: string;
  segmentNo?: number;
  durationSeconds?: number;
  uploadStatus?: string;
  ownerLatitude?: number | null;
  ownerLongitude?: number | null;
  ownerLocationAccuracy?: number | null;
  ownerLocationDtm?: string | null;
}

export interface LiveSessionEvent {
  eventId: number;
  eventType: string;
  actor?: string;
  eventDtm?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface LiveSessionSummary {
  cattleLiveSessionId: number;
  sessionRef?: string;
  cattleIntimationGenId: number;
  referenceNo?: string;
  companyGenId?: string;
  surveyorName?: string;
  surveyorMobile?: string;
  surveyorLoginId?: string;
  createdBy?: string;
  status: string;
  inviteUrl?: string;
  expiryHours?: number;
  expiresAt?: string;
  createdDtm?: string;
  surveyorJoinedDtm?: string;
  ownerJoinedDtm?: string;
  startedDtm?: string;
  endedDtm?: string;
  durationSeconds?: number;
  endReason?: string;
  connectionStatus?: string;
  lastEventDtm?: string;
  photoCount?: number;
  recordingCount?: number;
  ownerLatitude?: number | null;
  ownerLongitude?: number | null;
  ownerLocationAccuracy?: number | null;
  ownerLocationDtm?: string | null;
  media?: LiveMediaItem[];
  events?: LiveSessionEvent[];
}

export interface LiveClaimSummary {
  claimNo?: string;
  policyNo?: string;
  assetDetail?: string;
  insurerName?: string;
  insuredName?: string;
  insuredMobile?: string;
  placeLoss?: string;
  dateLoss?: string;
  lossTime?: string;
}

export interface LiveInviteData {
  status: string;
  sessionRef?: string;
  expiresAt?: string;
  claimSummary?: LiveClaimSummary;
  instructions?: string[];
  surveyorName?: string;
  recordingEnabled?: boolean;
}

export interface LiveTokenData {
  cattleLiveSessionId?: number;
  sessionRef?: string;
  status?: string;
  livekitToken: string;
  livekitUrl: string;
  roomName: string;
  identity: string;
  expiresAt?: string;
  ownerLatitude?: number | null;
  ownerLongitude?: number | null;
  ownerLocationAccuracy?: number | null;
  ownerLocationDtm?: string | null;
}

export interface LiveOwnerLocationPayload {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  capturedAt?: string | null;
}

export interface UpdateLiveOwnerLocationRequest {
  latitude: number;
  longitude: number;
  locationAccuracy?: number | null;
  locationCapturedDtm?: string;
}

export interface LiveResponse<T = any> {
  message: string;
  data: T;
  httpStatus: string;
  name?: string | null;
}

export interface LiveClaimInfo {
  claimType?: string;
  claimId?: number;
  companyGenId?: string;
  referenceNo?: string;
  claimNo?: string;
  policyNo?: string;
  assetDetail?: string;
  insurerName?: string;
  insuredName?: string;
  insuredMobile?: string;
  placeLoss?: string;
  dateLoss?: string;
  lossTime?: string;
}

export interface CreateLiveSessionRequest {
  cattleIntimationGenId: number;
  claimType?: string;
  companyGenId: string;
  userSurveyorLoginId?: string;
  surveyorRegId?: number | null;
  expiryHours: number;
}

export interface LiveSessionActionRequest {
  companyGenId: string;
  userSurveyorLoginId?: string;
  surveyorRegId?: number | null;
}

export interface RegisterLiveMediaRequest {
  companyGenId: string;
  userSurveyorLoginId?: string;
  mediaType: 'PHOTO' | 'RECORDING';
  fileUuid: string;
  originalName?: string;
  extension?: string;
  uploadType: 'images' | 'video';
  sizeBytes?: number;
  sha256: string;
  capturedDtm?: string;
  segmentNo?: number;
  durationSeconds?: number;
  ownerLatitude?: number | null;
  ownerLongitude?: number | null;
  ownerLocationAccuracy?: number | null;
  ownerLocationDtm?: string | null;
}

export interface UploadEvidenceResponse {
  uuid: string;
  fileName: string;
  base64Data?: string | null;
  message: string;
  httpStatus?: string | null;
}

// ============================================================================
// Service
// ============================================================================

class MiscLiveVerificationService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      timeout: 60000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async createSession(request: CreateLiveSessionRequest): Promise<LiveResponse<{ cattleLiveSessionId: number; inviteUrl: string; expiresAt: string; expiryHours: number; status: string; sessionRef?: string }>> {
    const response: AxiosResponse = await this.api.post(
      buildMainApiUrl(miscLiveVerificationRoutes.Create_Session),
      request,
    );
    return response.data;
  }

  async listSessions(params: { cattleIntimationGenId: number; companyGenId: string; claimType?: string }): Promise<LiveResponse<{ sessions: LiveSessionSummary[]; livekitUrl?: string; referenceNo?: string }>> {
    const query = new URLSearchParams();
    query.append('cattleIntimationGenId', String(params.cattleIntimationGenId));
    query.append('companyGenId', params.companyGenId);
    if (params.claimType) {
      query.append('claimType', params.claimType);
    }

    const response: AxiosResponse = await this.api.get(
      `${buildMainApiUrl(miscLiveVerificationRoutes.List_Sessions)}?${query.toString()}`,
    );
    return response.data;
  }

  async getClaimInfo(params: {
    claimType?: string;
    claimId?: number;
    companyGenId?: string;
    referenceNo?: string;
  }): Promise<LiveResponse<LiveClaimInfo>> {
    const query = new URLSearchParams();
    if (params.claimType) query.append('claimType', params.claimType);
    if (params.claimId) query.append('claimId', String(params.claimId));
    if (params.companyGenId) query.append('companyGenId', params.companyGenId);
    if (params.referenceNo) query.append('referenceNo', params.referenceNo);
    const response: AxiosResponse = await this.api.get(
      `${buildMainApiUrl(miscLiveVerificationRoutes.Claim_Info)}?${query.toString()}`,
    );
    return response.data;
  }

  async requestSurveyorToken(
    liveSessionId: number,
    request: LiveSessionActionRequest,
  ): Promise<LiveResponse<LiveTokenData>> {
    const response: AxiosResponse = await this.api.post(
      buildMainApiUrl(miscLiveVerificationRoutes.Surveyor_Token(liveSessionId)),
      request,
    );
    return response.data;
  }

  async revokeSession(
    liveSessionId: number,
    request: LiveSessionActionRequest,
  ): Promise<LiveResponse<any>> {
    const response: AxiosResponse = await this.api.post(
      buildMainApiUrl(miscLiveVerificationRoutes.Revoke_Session(liveSessionId)),
      request,
    );
    return response.data;
  }

  async endSession(
    liveSessionId: number,
    request: LiveSessionActionRequest,
  ): Promise<LiveResponse<any>> {
    const response: AxiosResponse = await this.api.post(
      buildMainApiUrl(miscLiveVerificationRoutes.End_Session(liveSessionId)),
      request,
    );
    return response.data;
  }

  async postEvent(
    liveSessionId: number,
    payload: {
      companyGenId: string;
      userSurveyorLoginId?: string;
      eventType: string;
      actor?: string;
      connectionStatus?: string;
      details?: string;
    },
  ): Promise<LiveResponse<any>> {
    const response: AxiosResponse = await this.api.post(
      buildMainApiUrl(miscLiveVerificationRoutes.Session_Events(liveSessionId)),
      payload,
    );
    return response.data;
  }

  async registerMedia(
    liveSessionId: number,
    request: RegisterLiveMediaRequest,
  ): Promise<LiveResponse<{ mediaId: number; mediaType: string; fileUuid: string }>> {
    const response: AxiosResponse = await this.api.post(
      buildMainApiUrl(miscLiveVerificationRoutes.Session_Media(liveSessionId)),
      request,
    );
    return response.data;
  }

  async getInvite(token: string): Promise<LiveResponse<LiveInviteData>> {
    const response: AxiosResponse = await this.api.get(
      buildMainApiUrl(miscLiveVerificationRoutes.Invite(token)),
    );
    return response.data;
  }

  async joinInvite(
    token: string,
    payload: {
      consent: boolean;
      userAgent?: string;
      latitude?: number;
      longitude?: number;
      locationAccuracy?: number | null;
      locationCapturedDtm?: string;
    },
  ): Promise<LiveResponse<LiveTokenData>> {
    const response: AxiosResponse = await this.api.post(
      buildMainApiUrl(miscLiveVerificationRoutes.Invite_Join(token)),
      payload,
    );
    return response.data;
  }

  async updateOwnerLocation(
    token: string,
    payload: UpdateLiveOwnerLocationRequest,
  ): Promise<LiveResponse<any>> {
    const response: AxiosResponse = await this.api.post(
      buildMainApiUrl(miscLiveVerificationRoutes.Invite_Location(token)),
      payload,
    );
    return response.data;
  }

  async uploadFile(
    file: File | Blob,
    referenceNo: string,
    uploadType: 'images' | 'video',
  ): Promise<UploadEvidenceResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('referenceNo', referenceNo);
    formData.append('uploadType', uploadType);

    const response: AxiosResponse<UploadEvidenceResponse> = await this.api.post(
      buildMainApiUrl(miscLiveVerificationRoutes.Upload_File),
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 180000 },
    );
    return response.data;
  }

  async getFileAsDataUrl(
    fileUuid: string,
    referenceNo: string,
    uploadType: 'images' | 'video',
  ): Promise<string | null> {
    const query = new URLSearchParams();
    query.append('uuid', fileUuid);
    query.append('referenceNo', referenceNo);
    query.append('uploadType', uploadType);

    const response: AxiosResponse = await this.api.get(
      `${buildMainApiUrl(miscLiveVerificationRoutes.Get_File)}?${query.toString()}`,
      { timeout: 180000 },
    );

    const data = response.data?.data;
    const base64 = data?.base64Data;
    if (!base64) return null;
    if (String(base64).startsWith('data:')) return base64;

    // The file service returns the extension (".jpg", ".webm") in docType,
    // not a MIME type.
    const extension = String(data?.docType || '').replace('.', '').toLowerCase();
    let mimeType: string;
    if (uploadType === 'video') {
      mimeType = extension === 'mp4' ? 'video/mp4' : 'video/webm';
    } else if (extension === 'png') {
      mimeType = 'image/png';
    } else if (extension === 'webp') {
      mimeType = 'image/webp';
    } else {
      mimeType = 'image/jpeg';
    }
    return `data:${mimeType};base64,${base64}`;
  }
}

export const miscLiveVerificationService = new MiscLiveVerificationService();

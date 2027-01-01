/**
 * Live Cattle Video Verification API Routes
 * All routes are relative to the main API base URL.
 */

export const miscLiveVerificationRoutes = {
  Create_Session: 'cattle/live/sessions',
  List_Sessions: 'cattle/live/sessions',
    Claim_Info: 'cattle/live/claim-info',

  Surveyor_Token: (liveSessionId: number) =>
    `cattle/live/sessions/${liveSessionId}/surveyor-token`,
  Revoke_Session: (liveSessionId: number) =>
    `cattle/live/sessions/${liveSessionId}/revoke`,
  End_Session: (liveSessionId: number) =>
    `cattle/live/sessions/${liveSessionId}/end`,
  Session_Events: (liveSessionId: number) =>
    `cattle/live/sessions/${liveSessionId}/events`,
  Session_Media: (liveSessionId: number) =>
    `cattle/live/sessions/${liveSessionId}/media`,
  Invite: (token: string) =>
    `cattle/live/invite/${encodeURIComponent(token)}`,
  Invite_Join: (token: string) =>
    `cattle/live/invite/${encodeURIComponent(token)}/join`,
  Invite_Location: (token: string) =>
    `cattle/live/invite/${encodeURIComponent(token)}/location`,
  Upload_File: 'restore/uploadFile',
  Get_File: 'restore/getFileByReferenceNoAndUid',
} as const;

package com.insuretech.survey.service;

import com.insuretech.survey.model.CattleLiveCreateSessionRequest;
import com.insuretech.survey.model.CattleLiveEventRequest;
import com.insuretech.survey.model.CattleLiveJoinRequest;
import com.insuretech.survey.model.CattleLiveLocationRequest;
import com.insuretech.survey.model.CattleLiveMediaRequest;
import com.insuretech.survey.model.CattleLiveSessionActionRequest;
import com.insuretech.survey.model.ResponseModel;

public interface CattleLiveVerificationService {

	ResponseModel createSession(CattleLiveCreateSessionRequest request);

	ResponseModel listSessions(Long cattleIntimationGenId, String companyGenId, String claimType);

	ResponseModel claimInfo(String claimType, Long claimId, String companyGenId, String referenceNo);

	ResponseModel surveyorToken(Long liveSessionId, CattleLiveSessionActionRequest request);

	ResponseModel revokeSession(Long liveSessionId, CattleLiveSessionActionRequest request);

	ResponseModel endSession(Long liveSessionId, CattleLiveSessionActionRequest request);

	ResponseModel addEvent(Long liveSessionId, CattleLiveEventRequest request);

	ResponseModel registerMedia(Long liveSessionId, CattleLiveMediaRequest request);

	ResponseModel getInvite(String token);

	ResponseModel joinInvite(String token, CattleLiveJoinRequest request, String ipAddress, String userAgent);

	ResponseModel updateOwnerLocation(String token, CattleLiveLocationRequest request, String ipAddress,
			String userAgent);

	boolean handleWebhook(String body, String authorizationHeader);

	void expireStaleSessions();

	void closeIdleSessions();
}

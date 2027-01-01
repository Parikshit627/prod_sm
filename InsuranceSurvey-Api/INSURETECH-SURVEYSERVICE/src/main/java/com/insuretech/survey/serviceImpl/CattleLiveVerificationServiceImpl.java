package com.insuretech.survey.serviceImpl;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Collections;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.insuretech.survey.constant.CattleLiveConstants;
import com.insuretech.survey.entity.CattleIntimationDetails;
import com.insuretech.survey.entity.CattleLiveMedia;
import com.insuretech.survey.entity.CattleLiveSession;
import com.insuretech.survey.entity.CattleLiveSessionEvent;
import com.insuretech.survey.entity.InspectionForm;
import com.insuretech.survey.entity.UserSurveyorBasicDetails;
import com.insuretech.survey.live.LiveKitProperties;
import com.insuretech.survey.live.LiveKitService;
import com.insuretech.survey.model.CattleLiveCreateSessionRequest;
import com.insuretech.survey.model.CattleLiveEventRequest;
import com.insuretech.survey.model.CattleLiveJoinRequest;
import com.insuretech.survey.model.CattleLiveLocationRequest;
import com.insuretech.survey.model.CattleLiveMediaRequest;
import com.insuretech.survey.model.CattleLiveSessionActionRequest;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.repo.CattleIntimationDetailsRepo;
import com.insuretech.survey.repo.CattleLiveMediaRepo;
import com.insuretech.survey.repo.CattleLiveSessionEventRepo;
import com.insuretech.survey.repo.CattleLiveSessionRepo;
import com.insuretech.survey.repo.InspectionFormRepo;
import com.insuretech.survey.repo.UserSurveyorBasicDetailsRepo;
import com.insuretech.survey.service.CattleLiveVerificationService;

import jakarta.transaction.Transactional;

@Service
public class CattleLiveVerificationServiceImpl implements CattleLiveVerificationService {

	Logger log = LoggerFactory.getLogger(CattleLiveVerificationServiceImpl.class);

	private static final SecureRandom SECURE_RANDOM = new SecureRandom();

	private final CattleLiveSessionRepo sessionRepo;
	private final CattleLiveSessionEventRepo eventRepo;
	private final CattleLiveMediaRepo mediaRepo;
	private final CattleIntimationDetailsRepo cattleIntimationDetailsRepo;
	private final InspectionFormRepo inspectionFormRepo;
	private final UserSurveyorBasicDetailsRepo userSurveyorBasicDetailsRepo;
	private final LiveKitService liveKitService;
	private final LiveKitProperties liveKitProperties;
	private final ObjectMapper objectMapper;

	public CattleLiveVerificationServiceImpl(CattleLiveSessionRepo sessionRepo,
			CattleLiveSessionEventRepo eventRepo, CattleLiveMediaRepo mediaRepo,
			CattleIntimationDetailsRepo cattleIntimationDetailsRepo, InspectionFormRepo inspectionFormRepo,
			UserSurveyorBasicDetailsRepo userSurveyorBasicDetailsRepo, LiveKitService liveKitService,
			LiveKitProperties liveKitProperties, ObjectMapper objectMapper) {
		this.sessionRepo = sessionRepo;
		this.eventRepo = eventRepo;
		this.mediaRepo = mediaRepo;
		this.cattleIntimationDetailsRepo = cattleIntimationDetailsRepo;
		this.inspectionFormRepo = inspectionFormRepo;
		this.userSurveyorBasicDetailsRepo = userSurveyorBasicDetailsRepo;
		this.liveKitService = liveKitService;
		this.liveKitProperties = liveKitProperties;
		this.objectMapper = objectMapper;
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel createSession(CattleLiveCreateSessionRequest request) {
		if (!liveKitProperties.isEnabled()) {
			return fail(HttpStatus.SERVICE_UNAVAILABLE, "Live verification is disabled");
		}
		if (request == null || request.getCattleIntimationGenId() == null
				|| isBlank(request.getCompanyGenId())) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid parameter : cattleIntimationGenId/companyGenId");
		}
		if (!liveKitService.isConfigured()) {
			return fail(HttpStatus.SERVICE_UNAVAILABLE, "LiveKit is not configured");
		}

		ResolvedClaim claim = resolveClaim(request.getClaimType(), request.getCattleIntimationGenId(), null);
		if (claim == null) {
			return fail(HttpStatus.NOT_FOUND, "Claim not found");
		}
		if (!sameCompany(claim.companyGenId, request.getCompanyGenId())) {
			return fail(HttpStatus.BAD_REQUEST, "Claim does not belong to this company");
		}
		String effectiveCompanyGenId = claim.companyGenId;
		if (request.getSurveyorRegId() != null && claim.surveyorRegId != null
				&& !request.getSurveyorRegId().equals(claim.surveyorRegId)) {
			return fail(HttpStatus.BAD_REQUEST, "Surveyor is not assigned to this claim");
		}
		if (isBlank(claim.referenceNo) || claim.referenceNo.split("/").length < 3) {
			return fail(HttpStatus.BAD_REQUEST,
					"Claim reference number is not compatible with file storage");
		}

		// One open link per claim at a time: retire every older open session first.
		List<CattleLiveSession> openSessions = sessionRepo
				.findByCattleIntimationGenIdAndCompanyGenIdAndStatusIn(claim.id,
						effectiveCompanyGenId, CattleLiveConstants.OPEN_SESSION_STATUSES);
		for (CattleLiveSession open : openSessions) {
			Timestamp end = now();
			open.setStatus(CattleLiveConstants.STATUS_REVOKED);
			open.setEndedDtm(end);
			open.setEndReason(CattleLiveConstants.END_REASON_SUPERSEDED);
			open.setDurationSeconds(computeDuration(open, end));
			open.setLastEventDtm(end);
			sessionRepo.save(open);
			logEvent(open, CattleLiveConstants.EVENT_LINK_REVOKED, CattleLiveConstants.ACTOR_SURVEYOR,
					jsonDetails("reason", CattleLiveConstants.END_REASON_SUPERSEDED), null, null);
			liveKitService.deleteRoom(roomName(open));
		}
		if (!openSessions.isEmpty()) {
			sessionRepo.flush();
		}

		int expiryHours = normalizeExpiryHours(request.getExpiryHours());
		String token = newInviteToken();
		String tokenHash = sha256Hex(token);

		CattleLiveSession session = new CattleLiveSession();
		session.setSessionUuid(UUID.randomUUID());
		session.setCattleIntimationGenId(claim.id);
		session.setReferenceNo(claim.referenceNo);
		session.setCompanyGenId(effectiveCompanyGenId);
		session.setSurveyorRegId(claim.surveyorRegId != null ? claim.surveyorRegId : request.getSurveyorRegId());
		session.setSurveyorLoginId(
				!isBlank(request.getUserSurveyorLoginId()) ? request.getUserSurveyorLoginId()
						: claim.createdBy);
		session.setSurveyorName(claim.surveyorName);
		session.setSurveyorMobile(claim.surveyorMobile);
		session.setInviteTokenHash(tokenHash);
		session.setInviteToken(token);
		session.setInviteTokenHint(token.substring(0, Math.min(8, token.length())));
		session.setStatus(CattleLiveConstants.STATUS_CREATED);
		session.setExpiryHours(expiryHours);
		session.setExpiresAt(new Timestamp(System.currentTimeMillis() + (expiryHours * 60L * 60L * 1000L)));
		session.setCreatedBy(!isBlank(request.getUserSurveyorLoginId()) ? request.getUserSurveyorLoginId()
				: claim.createdBy);
		session.setCreatedDtm(now());
		session.setConnectionStatus(CattleLiveConstants.CONNECTION_OFFLINE);
		session.setLastEventDtm(now());

		CattleLiveSession saved = sessionRepo.save(session);
		logEvent(saved, CattleLiveConstants.EVENT_SESSION_CREATED, CattleLiveConstants.ACTOR_SURVEYOR,
				jsonDetails("expiryHours", expiryHours), null, null);

		Map<String, Object> data = new LinkedHashMap<>();
		data.put("cattleLiveSessionId", saved.getLiveSessionId());
		data.put("sessionRef", saved.getInviteTokenHint());
		data.put("inviteUrl", buildInviteUrl(token));
		data.put("expiresAt", saved.getExpiresAt());
		data.put("expiryHours", expiryHours);
		data.put("status", saved.getStatus());

		return ok("Live verification link created", data);
	}

	@Override
	public ResponseModel listSessions(Long cattleIntimationGenId, String companyGenId, String claimType) {
		if (!liveKitProperties.isEnabled()) {
			return fail(HttpStatus.SERVICE_UNAVAILABLE, "Live verification is disabled");
		}
		if (cattleIntimationGenId == null || isBlank(companyGenId)) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid parameter : claimId/companyGenId");
		}
		ResolvedClaim claim = resolveClaim(claimType, cattleIntimationGenId, null);
		if (claim == null) {
			return fail(HttpStatus.NOT_FOUND, "Claim not found");
		}
		if (!sameCompany(claim.companyGenId, companyGenId)) {
			return fail(HttpStatus.BAD_REQUEST, "Claim does not belong to this company");
		}

		List<CattleLiveSession> sessions = sessionRepo
				.findByCattleIntimationGenIdAndCompanyGenIdOrderByLiveSessionIdDesc(cattleIntimationGenId,
						claim.companyGenId);
		if (sessions.isEmpty()) {
			return fail(HttpStatus.NO_CONTENT, "No live verification sessions found");
		}

		List<Map<String, Object>> sessionList = new ArrayList<>();
		for (CattleLiveSession session : sessions) {
			sessionList.add(toSessionMap(session));
		}

		Map<String, Object> data = new LinkedHashMap<>();
		data.put("sessions", sessionList);
		data.put("livekitUrl", liveKitProperties.getLivekitUrl());
		data.put("referenceNo", claim.referenceNo);
		return ok("Live verification sessions fetched", data);
	}

	@Override
	public ResponseModel claimInfo(String claimType, Long claimId, String companyGenId, String referenceNo) {
		if (claimId == null && isBlank(referenceNo)) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid parameter : claimId/referenceNo");
		}
		ResolvedClaim claim = resolveClaim(claimType, claimId, referenceNo);
		if (claim == null) {
			return fail(HttpStatus.NOT_FOUND, "Claim not found");
		}
		if (!isBlank(companyGenId) && !sameCompany(claim.companyGenId, companyGenId)) {
			return fail(HttpStatus.BAD_REQUEST, "Claim does not belong to this company");
		}
		Map<String, Object> data = new LinkedHashMap<>();
		data.put("claimType", claim.claimType);
		data.put("claimId", claim.id);
		data.put("companyGenId", claim.companyGenId);
		data.put("referenceNo", claim.referenceNo);
		data.put("claimNo", claim.claimNo);
		data.put("policyNo", claim.policyNo);
		data.put("assetDetail", claim.assetDetail);
		data.put("insurerName", claim.insurerName);
		data.put("insuredName", claim.insuredName);
		data.put("insuredMobile", claim.insuredMobile);
		data.put("placeLoss", claim.placeLoss);
		data.put("dateLoss", claim.dateLoss);
		data.put("lossTime", claim.lossTime);
		return ok("Claim info fetched", data);
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel surveyorToken(Long liveSessionId, CattleLiveSessionActionRequest request) {
		if (liveSessionId == null || request == null || isBlank(request.getCompanyGenId())) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid parameter : liveSessionId/companyGenId");
		}
		CattleLiveSession session = sessionRepo.findById(liveSessionId).orElse(null);
		if (session == null) {
			return fail(HttpStatus.NOT_FOUND, "Live session not found");
		}
		if (!sameCompany(session.getCompanyGenId(), request.getCompanyGenId())) {
			return fail(HttpStatus.BAD_REQUEST, "Live session does not belong to this company");
		}
		if (request.getSurveyorRegId() != null && session.getSurveyorRegId() != null
				&& !request.getSurveyorRegId().equals(session.getSurveyorRegId())) {
			return fail(HttpStatus.BAD_REQUEST, "Surveyor is not assigned to this live session");
		}
		if (ensureNotExpired(session)) {
			return fail(HttpStatus.BAD_REQUEST, "Live session has expired");
		}
		if (isTerminal(session.getStatus())) {
			return fail(HttpStatus.BAD_REQUEST, "Live session is " + session.getStatus());
		}
		if (!liveKitService.isConfigured()) {
			return fail(HttpStatus.SERVICE_UNAVAILABLE, "LiveKit is not configured");
		}

		Timestamp now = now();
		boolean firstJoin = session.getSurveyorJoinedDtm() == null;
		if (firstJoin) {
			session.setSurveyorJoinedDtm(now);
		}
		if (session.getOwnerJoinedDtm() != null) {
			session.setStatus(CattleLiveConstants.STATUS_ACTIVE);
		} else if (CattleLiveConstants.STATUS_CREATED.equals(session.getStatus())) {
			session.setStatus(CattleLiveConstants.STATUS_WAITING);
		}
		session.setConnectionStatus(CattleLiveConstants.CONNECTION_ONLINE);
		session.setLastEventDtm(now);
		sessionRepo.save(session);

		logEvent(session, firstJoin ? CattleLiveConstants.EVENT_SURVEYOR_JOINED : CattleLiveConstants.EVENT_RECONNECTED,
				CattleLiveConstants.ACTOR_SURVEYOR, null, null, null);

		String identity = "surveyor-" + session.getSessionUuid();
		long ttl = secondsUntilExpiry(session);
		String token = liveKitService.createJoinToken(roomName(session), identity,
				buildSurveyorDisplayName(session), ttl, false);

		return ok("Surveyor token created", toTokenMap(session, token, identity));
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel revokeSession(Long liveSessionId, CattleLiveSessionActionRequest request) {
		if (liveSessionId == null || request == null || isBlank(request.getCompanyGenId())) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid parameter : liveSessionId/companyGenId");
		}
		CattleLiveSession session = sessionRepo.findById(liveSessionId).orElse(null);
		if (session == null) {
			return fail(HttpStatus.NOT_FOUND, "Live session not found");
		}
		if (!sameCompany(session.getCompanyGenId(), request.getCompanyGenId())) {
			return fail(HttpStatus.BAD_REQUEST, "Live session does not belong to this company");
		}
		if (isTerminal(session.getStatus())) {
			return ok("Live session is already " + session.getStatus(), toStatusMap(session));
		}

		markTerminal(session, CattleLiveConstants.STATUS_REVOKED, CattleLiveConstants.END_REASON_REVOKED,
				CattleLiveConstants.ACTOR_SURVEYOR, CattleLiveConstants.EVENT_LINK_REVOKED, null);
		return ok("Live verification link revoked", toStatusMap(session));
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel endSession(Long liveSessionId, CattleLiveSessionActionRequest request) {
		if (liveSessionId == null || request == null || isBlank(request.getCompanyGenId())) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid parameter : liveSessionId/companyGenId");
		}
		CattleLiveSession session = sessionRepo.findById(liveSessionId).orElse(null);
		if (session == null) {
			return fail(HttpStatus.NOT_FOUND, "Live session not found");
		}
		if (!sameCompany(session.getCompanyGenId(), request.getCompanyGenId())) {
			return fail(HttpStatus.BAD_REQUEST, "Live session does not belong to this company");
		}
		if (CattleLiveConstants.STATUS_ENDED.equals(session.getStatus())) {
			return ok("Live session already ended", toStatusMap(session));
		}
		if (CattleLiveConstants.STATUS_REVOKED.equals(session.getStatus())
				|| CattleLiveConstants.STATUS_EXPIRED.equals(session.getStatus())) {
			return fail(HttpStatus.BAD_REQUEST, "Live session is " + session.getStatus());
		}

		markTerminal(session, CattleLiveConstants.STATUS_ENDED,
				CattleLiveConstants.END_REASON_SURVEYOR_ENDED, CattleLiveConstants.ACTOR_SURVEYOR,
				CattleLiveConstants.EVENT_SESSION_ENDED, null);
		return ok("Live session ended", toStatusMap(session));
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel addEvent(Long liveSessionId, CattleLiveEventRequest request) {
		if (liveSessionId == null || request == null || isBlank(request.getCompanyGenId())
				|| isBlank(request.getEventType())) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid parameter : liveSessionId/companyGenId/eventType");
		}
		CattleLiveSession session = sessionRepo.findById(liveSessionId).orElse(null);
		if (session == null) {
			return fail(HttpStatus.NOT_FOUND, "Live session not found");
		}
		if (!sameCompany(session.getCompanyGenId(), request.getCompanyGenId())) {
			return fail(HttpStatus.BAD_REQUEST, "Live session does not belong to this company");
		}

		String eventType = request.getEventType().trim().toUpperCase(Locale.ROOT);
		if (!CattleLiveConstants.CLIENT_EVENT_TYPES.contains(eventType)) {
			return fail(HttpStatus.BAD_REQUEST, "Event type is not allowed : " + eventType);
		}

		String actor = CattleLiveConstants.ACTOR_SURVEYOR;
		if (CattleLiveConstants.ACTOR_OWNER.equalsIgnoreCase(request.getActor())) {
			actor = CattleLiveConstants.ACTOR_OWNER;
		} else if (CattleLiveConstants.ACTOR_SYSTEM.equalsIgnoreCase(request.getActor())) {
			actor = CattleLiveConstants.ACTOR_SYSTEM;
		}

		if (!isBlank(request.getConnectionStatus())) {
			String connectionStatus = request.getConnectionStatus().trim().toUpperCase(Locale.ROOT);
			if (Set.of(CattleLiveConstants.CONNECTION_ONLINE, CattleLiveConstants.CONNECTION_OFFLINE,
					CattleLiveConstants.CONNECTION_RECONNECTING).contains(connectionStatus)) {
				session.setConnectionStatus(connectionStatus);
			}
		}

		String details = request.getDetails();
		if (details != null && details.length() > 4000) {
			details = details.substring(0, 4000);
		}
		session.setLastEventDtm(now());
		sessionRepo.save(session);
		logEvent(session, eventType, actor, details, null, null);

		return ok("Event recorded", toStatusMap(session));
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel registerMedia(Long liveSessionId, CattleLiveMediaRequest request) {
		if (liveSessionId == null || request == null || isBlank(request.getCompanyGenId())
				|| isBlank(request.getMediaType()) || isBlank(request.getFileUuid())) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid parameter : liveSessionId/companyGenId/mediaType/fileUuid");
		}
		CattleLiveSession session = sessionRepo.findById(liveSessionId).orElse(null);
		if (session == null) {
			return fail(HttpStatus.NOT_FOUND, "Live session not found");
		}
		if (!sameCompany(session.getCompanyGenId(), request.getCompanyGenId())) {
			return fail(HttpStatus.BAD_REQUEST, "Live session does not belong to this company");
		}

		String mediaType = request.getMediaType().trim().toUpperCase(Locale.ROOT);
		String expectedUploadType;
		if (CattleLiveConstants.MEDIA_TYPE_PHOTO.equals(mediaType)) {
			expectedUploadType = CattleLiveConstants.UPLOAD_TYPE_IMAGES;
		} else if (CattleLiveConstants.MEDIA_TYPE_RECORDING.equals(mediaType)) {
			expectedUploadType = CattleLiveConstants.UPLOAD_TYPE_VIDEO;
		} else {
			return fail(HttpStatus.BAD_REQUEST, "Invalid mediaType : " + mediaType);
		}

		String uploadType = isBlank(request.getUploadType()) ? expectedUploadType
				: request.getUploadType().trim().toLowerCase(Locale.ROOT);
		if (!expectedUploadType.equals(uploadType)) {
			return fail(HttpStatus.BAD_REQUEST, "uploadType does not match mediaType");
		}

		String sha256 = request.getSha256() == null ? null : request.getSha256().trim().toLowerCase(Locale.ROOT);
		if (sha256 == null || !sha256.matches("[0-9a-f]{64}")) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid sha256");
		}

		if (CattleLiveConstants.MEDIA_TYPE_PHOTO.equals(mediaType)) {
			long photoCount = mediaRepo.countByLiveSessionIdAndMediaType(liveSessionId,
					CattleLiveConstants.MEDIA_TYPE_PHOTO);
			if (photoCount >= CattleLiveConstants.MAX_PHOTOS_PER_SESSION) {
				return fail(HttpStatus.BAD_REQUEST,
						"Maximum " + CattleLiveConstants.MAX_PHOTOS_PER_SESSION
								+ " photos are allowed per live verification");
			}
		}
		if (CattleLiveConstants.MEDIA_TYPE_RECORDING.equals(mediaType)
				&& (request.getDurationSeconds() == null || request.getDurationSeconds() < 1L
						|| request.getDurationSeconds() > CattleLiveConstants.MAX_RECORDING_SECONDS)) {
			return fail(HttpStatus.BAD_REQUEST,
					"Recording duration must be between 1 and "
							+ CattleLiveConstants.MAX_RECORDING_SECONDS + " seconds");
		}

		boolean requestHasLocation = request.getOwnerLatitude() != null
				|| request.getOwnerLongitude() != null;
		if (requestHasLocation
				&& !validCoordinates(request.getOwnerLatitude(), request.getOwnerLongitude())) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid owner location coordinates");
		}

		String referenceNo = session.getReferenceNo();
		if (isBlank(referenceNo) || referenceNo.split("/").length < 3) {
			return fail(HttpStatus.BAD_REQUEST,
					"Claim reference number is not compatible with file storage");
		}

		String extension = request.getExtension();
		if (isBlank(extension)) {
			extension = extensionOf(request.getFileUuid());
		}

		CattleLiveMedia media = new CattleLiveMedia();
		media.setLiveSessionId(liveSessionId);
		media.setMediaType(mediaType);
		media.setReferenceNo(referenceNo);
		media.setCompanyGenId(session.getCompanyGenId());
		media.setFileUuid(request.getFileUuid().trim());
		media.setOriginalName(request.getOriginalName());
		media.setExtension(extension);
		media.setUploadType(uploadType);
		media.setSizeBytes(request.getSizeBytes() == null ? 0L : request.getSizeBytes());
		media.setSha256(sha256);
		media.setCapturedDtm(parseCapturedDtm(request.getCapturedDtm()));
		media.setSegmentNo(request.getSegmentNo());
		media.setDurationSeconds(request.getDurationSeconds());
		media.setUploadStatus(CattleLiveConstants.UPLOAD_STATUS_UPLOADED);
		media.setCreatedBy(!isBlank(request.getUserSurveyorLoginId()) ? request.getUserSurveyorLoginId()
				: session.getSurveyorLoginId());
		media.setCreatedDtm(now());
		media.setOwnerLatitude(requestHasLocation ? request.getOwnerLatitude() : session.getOwnerLatitude());
		media.setOwnerLongitude(requestHasLocation ? request.getOwnerLongitude() : session.getOwnerLongitude());
		media.setOwnerLocationAccuracy(requestHasLocation
				? sanitizeAccuracy(request.getOwnerLocationAccuracy())
				: session.getOwnerLocationAccuracy());
		media.setOwnerLocationDtm(requestHasLocation ? parseCapturedDtm(request.getOwnerLocationDtm())
				: session.getOwnerLocationDtm());

		CattleLiveMedia saved = mediaRepo.save(media);

		Timestamp now = now();
		session.setLastEventDtm(now);
		sessionRepo.save(session);
		logEvent(session,
				CattleLiveConstants.MEDIA_TYPE_PHOTO.equals(mediaType) ? CattleLiveConstants.EVENT_PHOTO_CAPTURED
						: CattleLiveConstants.EVENT_RECORDING_SEGMENT_SAVED,
				CattleLiveConstants.ACTOR_SURVEYOR,
				jsonDetails("mediaId", saved.getMediaId(), "fileUuid", saved.getFileUuid(), "segmentNo",
						saved.getSegmentNo(), "durationSeconds", saved.getDurationSeconds(), "sha256", sha256),
				null, null);

		Map<String, Object> data = new LinkedHashMap<>();
		data.put("mediaId", saved.getMediaId());
		data.put("mediaType", saved.getMediaType());
		data.put("fileUuid", saved.getFileUuid());
		return ok("Media registered", data);
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel getInvite(String token) {
		if (!liveKitProperties.isEnabled()) {
			return fail(HttpStatus.SERVICE_UNAVAILABLE, "Live verification is disabled");
		}
		if (isBlank(token)) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid invite link");
		}
		CattleLiveSession session = sessionRepo.findByInviteTokenHash(sha256Hex(token)).orElse(null);
		if (session == null) {
			return fail(HttpStatus.NOT_FOUND, "Invalid invite link");
		}
		if (ensureNotExpired(session)) {
			return ok("This invite link has expired", toStatusMap(session));
		}

		Map<String, Object> data = new LinkedHashMap<>();
		data.put("status", session.getStatus());
		data.put("sessionRef", session.getInviteTokenHint());
		data.put("expiresAt", session.getExpiresAt());

		if (isTerminal(session.getStatus())) {
			return ok("This invite link is no longer active", data);
		}

		ResolvedClaim claim = resolveClaimForSession(session);
		if (claim == null) {
			return fail(HttpStatus.NOT_FOUND, "Claim not found");
		}

		Map<String, Object> claimSummary = new LinkedHashMap<>();
		claimSummary.put("claimNo", claim.claimNo != null ? claim.claimNo : claim.referenceNo);
		claimSummary.put("policyNo", claim.policyNo);
		claimSummary.put("assetDetail", claim.assetDetail);
		claimSummary.put("insurerName", claim.insurerName);
		claimSummary.put("insuredName", maskName(claim.insuredName));
		claimSummary.put("insuredMobile", maskMobile(claim.insuredMobile));
		claimSummary.put("placeLoss", claim.placeLoss);
		claimSummary.put("dateLoss", claim.dateLoss);
		claimSummary.put("lossTime", claim.lossTime);
		claimSummary.put("claimType", claim.claimType);

		data.put("claimSummary", claimSummary);
		data.put("recordingEnabled", true);
		data.put("instructions", List.of("Keep the subject in a well-lit area",
				"Show the subject clearly from all sides", "Move slowly so every side is visible",
				"Keep your phone steady and stay connected to the internet",
				"Do not cover the camera or leave the frame"));
		data.put("surveyorName", session.getSurveyorName());

		return ok("Invite valid", data);
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel joinInvite(String token, CattleLiveJoinRequest request, String ipAddress,
			String userAgent) {
		if (request == null || !Boolean.TRUE.equals(request.getConsent())) {
			return fail(HttpStatus.BAD_REQUEST, "Consent is required to start the live verification");
		}
		if (isBlank(token)) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid invite link");
		}
		boolean locationSupplied = request.getLatitude() != null || request.getLongitude() != null;
		if (locationSupplied && !validCoordinates(request.getLatitude(), request.getLongitude())) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid owner location coordinates");
		}
		CattleLiveSession session = sessionRepo.findByInviteTokenHash(sha256Hex(token)).orElse(null);
		if (session == null) {
			return fail(HttpStatus.NOT_FOUND, "Invalid invite link");
		}
		if (ensureNotExpired(session)) {
			return fail(HttpStatus.BAD_REQUEST, "This invite link has expired");
		}
		if (isTerminal(session.getStatus())) {
			return fail(HttpStatus.BAD_REQUEST, "This invite link is no longer active");
		}
		if (!liveKitService.isConfigured()) {
			return fail(HttpStatus.SERVICE_UNAVAILABLE, "LiveKit is not configured");
		}

		String effectiveUserAgent = !isBlank(userAgent) ? userAgent : request.getUserAgent();
		if (effectiveUserAgent != null && effectiveUserAgent.length() > 255) {
			effectiveUserAgent = effectiveUserAgent.substring(0, 255);
		}

		Timestamp now = now();
		boolean firstJoin = session.getOwnerJoinedDtm() == null;
		if (firstJoin) {
			session.setOwnerJoinedDtm(now);
			session.setStartedDtm(now);
		}
		if (session.getSurveyorJoinedDtm() != null) {
			session.setStatus(CattleLiveConstants.STATUS_ACTIVE);
		} else if (CattleLiveConstants.STATUS_CREATED.equals(session.getStatus())
				|| CattleLiveConstants.STATUS_WAITING.equals(session.getStatus())) {
			session.setStatus(CattleLiveConstants.STATUS_WAITING);
		}
		session.setConnectionStatus(CattleLiveConstants.CONNECTION_ONLINE);
		session.setLastEventDtm(now);
		if (locationSupplied) {
			session.setOwnerLatitude(request.getLatitude());
			session.setOwnerLongitude(request.getLongitude());
			session.setOwnerLocationAccuracy(sanitizeAccuracy(request.getLocationAccuracy()));
			session.setOwnerLocationDtm(parseCapturedDtm(request.getLocationCapturedDtm()));
		}
		sessionRepo.save(session);

		logEvent(session, CattleLiveConstants.EVENT_CONSENT_ACCEPTED, CattleLiveConstants.ACTOR_OWNER,
				jsonDetails("consent", true), ipAddress, effectiveUserAgent);
		logEvent(session, firstJoin ? CattleLiveConstants.EVENT_OWNER_JOINED : CattleLiveConstants.EVENT_RECONNECTED,
				CattleLiveConstants.ACTOR_OWNER, null, ipAddress, effectiveUserAgent);
		if (locationSupplied) {
			logEvent(session, CattleLiveConstants.EVENT_OWNER_LOCATION, CattleLiveConstants.ACTOR_OWNER,
					jsonDetails("latitude", session.getOwnerLatitude(), "longitude", session.getOwnerLongitude(),
							"accuracy", session.getOwnerLocationAccuracy(), "capturedDtm",
							session.getOwnerLocationDtm()),
					ipAddress, effectiveUserAgent);
		}

		String identity = "owner-" + session.getSessionUuid() + "-" + randomNonce(4);
		long ttl = secondsUntilExpiry(session);
		String liveKitToken = liveKitService.createJoinToken(roomName(session), identity, "Owner",
				ttl, true);

		return ok("Join token created", toTokenMap(session, liveKitToken, identity));
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel updateOwnerLocation(String token, CattleLiveLocationRequest request, String ipAddress,
			String userAgent) {
		if (isBlank(token)) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid invite link");
		}
		if (request == null || !validCoordinates(request.getLatitude(), request.getLongitude())) {
			return fail(HttpStatus.BAD_REQUEST, "Invalid owner location coordinates");
		}
		CattleLiveSession session = sessionRepo.findByInviteTokenHash(sha256Hex(token)).orElse(null);
		if (session == null) {
			return fail(HttpStatus.NOT_FOUND, "Invalid invite link");
		}
		if (ensureNotExpired(session)) {
			return fail(HttpStatus.BAD_REQUEST, "This invite link has expired");
		}
		if (isTerminal(session.getStatus())) {
			return fail(HttpStatus.BAD_REQUEST, "This invite link is no longer active");
		}

		Timestamp locationDtm = parseCapturedDtm(request.getLocationCapturedDtm());
		session.setOwnerLatitude(request.getLatitude());
		session.setOwnerLongitude(request.getLongitude());
		session.setOwnerLocationAccuracy(sanitizeAccuracy(request.getLocationAccuracy()));
		session.setOwnerLocationDtm(locationDtm);
		session.setLastEventDtm(now());
		sessionRepo.save(session);
		logEvent(session, CattleLiveConstants.EVENT_OWNER_LOCATION, CattleLiveConstants.ACTOR_OWNER,
				jsonDetails("latitude", session.getOwnerLatitude(), "longitude", session.getOwnerLongitude(),
						"accuracy", session.getOwnerLocationAccuracy(), "capturedDtm", locationDtm),
				ipAddress, userAgent);

		Map<String, Object> data = toStatusMap(session);
		Map<String, Object> location = new LinkedHashMap<>();
		location.put("latitude", session.getOwnerLatitude());
		location.put("longitude", session.getOwnerLongitude());
		location.put("accuracy", session.getOwnerLocationAccuracy());
		location.put("capturedDtm", session.getOwnerLocationDtm());
		data.put("ownerLocation", location);
		return ok("Owner location updated", data);
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public boolean handleWebhook(String body, String authorizationHeader) {
		if (!liveKitService.verifyWebhook(authorizationHeader, body)) {
			return false;
		}
		try {
			JsonNode root = objectMapper.readTree(body);
			String event = root.path("event").asText("");
			String room = root.path("room").path("name").asText("");
			if (isBlank(event) || isBlank(room) || !room.startsWith("cattle-live-")) {
				return true;
			}

			UUID sessionUuid;
			try {
				sessionUuid = UUID.fromString(room.substring("cattle-live-".length()));
			} catch (IllegalArgumentException e) {
				return true;
			}

			CattleLiveSession session = sessionRepo.findBySessionUuid(sessionUuid).orElse(null);
			if (session == null) {
				return true;
			}

			String identity = root.path("participant").path("identity").asText("");
			Timestamp now = now();

			if ("participant_joined".equals(event)) {
				if (identity.startsWith("owner-")) {
					boolean firstJoin = session.getOwnerJoinedDtm() == null;
					if (firstJoin) {
						session.setOwnerJoinedDtm(now);
					}
					if (session.getStartedDtm() == null) {
						session.setStartedDtm(now);
					}
					if (session.getSurveyorJoinedDtm() != null) {
						session.setStatus(CattleLiveConstants.STATUS_ACTIVE);
					} else if (!isTerminal(session.getStatus())) {
						session.setStatus(CattleLiveConstants.STATUS_WAITING);
					}
					session.setConnectionStatus(CattleLiveConstants.CONNECTION_ONLINE);
					session.setLastEventDtm(now);
					sessionRepo.save(session);
					logEvent(session,
							firstJoin ? CattleLiveConstants.EVENT_OWNER_JOINED
									: CattleLiveConstants.EVENT_RECONNECTED,
							CattleLiveConstants.ACTOR_OWNER, null, null, null);
				} else if (identity.startsWith("surveyor-")) {
					boolean firstJoin = session.getSurveyorJoinedDtm() == null;
					if (firstJoin) {
						session.setSurveyorJoinedDtm(now);
					}
					if (session.getOwnerJoinedDtm() != null) {
						session.setStatus(CattleLiveConstants.STATUS_ACTIVE);
					} else if (CattleLiveConstants.STATUS_CREATED.equals(session.getStatus())) {
						session.setStatus(CattleLiveConstants.STATUS_WAITING);
					}
					session.setConnectionStatus(CattleLiveConstants.CONNECTION_ONLINE);
					session.setLastEventDtm(now);
					sessionRepo.save(session);
					logEvent(session,
							firstJoin ? CattleLiveConstants.EVENT_SURVEYOR_JOINED
									: CattleLiveConstants.EVENT_RECONNECTED,
							CattleLiveConstants.ACTOR_SURVEYOR, null, null, null);
				}
			} else if ("participant_left".equals(event)) {
				if (identity.startsWith("owner-")) {
					session.setConnectionStatus(CattleLiveConstants.CONNECTION_OFFLINE);
					session.setLastEventDtm(now);
					sessionRepo.save(session);
					logEvent(session, CattleLiveConstants.EVENT_OWNER_LEFT, CattleLiveConstants.ACTOR_OWNER, null,
							null, null);
				} else if (identity.startsWith("surveyor-")) {
					session.setLastEventDtm(now);
					sessionRepo.save(session);
					logEvent(session, CattleLiveConstants.EVENT_SURVEYOR_LEFT, CattleLiveConstants.ACTOR_SURVEYOR,
							null, null, null);
				}
			} else if ("room_finished".equals(event)) {
				if (!isTerminal(session.getStatus())) {
					markTerminal(session, CattleLiveConstants.STATUS_ENDED,
							CattleLiveConstants.END_REASON_ROOM_FINISHED, CattleLiveConstants.ACTOR_SYSTEM,
							CattleLiveConstants.EVENT_SESSION_ENDED, null);
				}
			}
			return true;
		} catch (Exception e) {
			log.error("Error handling LiveKit webhook : {}", e.getMessage());
			// Rethrow so the transaction rolls back and LiveKit retries delivery.
			throw new IllegalStateException("Error handling LiveKit webhook", e);
		}
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public void expireStaleSessions() {
		List<CattleLiveSession> expired = sessionRepo.findByStatusInAndExpiresAtBefore(
				CattleLiveConstants.OPEN_SESSION_STATUSES, now());
		for (CattleLiveSession session : expired) {
			log.info("Expiring cattle live session : {}", session.getLiveSessionId());
			markTerminal(session, CattleLiveConstants.STATUS_EXPIRED, CattleLiveConstants.END_REASON_LINK_EXPIRED,
					CattleLiveConstants.ACTOR_SYSTEM, CattleLiveConstants.EVENT_SESSION_EXPIRED, null);
		}
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public void closeIdleSessions() {
		int maxMinutes = liveKitProperties.getSessionMaxMinutes();
		if (maxMinutes <= 0) {
			return;
		}
		Timestamp cutoff = new Timestamp(System.currentTimeMillis() - (maxMinutes * 60L * 1000L));
		List<CattleLiveSession> activeSessions = sessionRepo.findByStatus(CattleLiveConstants.STATUS_ACTIVE);
		for (CattleLiveSession session : activeSessions) {
			Timestamp reference = session.getLastEventDtm();
			if (reference == null) {
				reference = session.getStartedDtm();
			}
			if (reference == null) {
				reference = session.getCreatedDtm();
			}
			if (reference != null && reference.before(cutoff)) {
				log.info("Closing idle cattle live session : {}", session.getLiveSessionId());
				markTerminal(session, CattleLiveConstants.STATUS_ENDED,
						CattleLiveConstants.END_REASON_IDLE_TIMEOUT, CattleLiveConstants.ACTOR_SYSTEM,
						CattleLiveConstants.EVENT_SESSION_ENDED, jsonDetails("reason",
								CattleLiveConstants.END_REASON_IDLE_TIMEOUT));
			}
		}
	}

	// ------------------------------------------------------------------
	// Helpers
	// ------------------------------------------------------------------

	private Map<String, Object> toSessionMap(CattleLiveSession session) {
		List<CattleLiveMedia> mediaList = mediaRepo.findByLiveSessionIdOrderByMediaIdAsc(session.getLiveSessionId());
		List<CattleLiveSessionEvent> events = eventRepo
				.findTop100ByLiveSessionIdOrderByEventIdDesc(session.getLiveSessionId());
		Collections.reverse(events);

		List<Map<String, Object>> media = new ArrayList<>();
		long photoCount = 0;
		long recordingCount = 0;
		for (CattleLiveMedia item : mediaList) {
			if (CattleLiveConstants.MEDIA_TYPE_PHOTO.equals(item.getMediaType())) {
				photoCount++;
			} else if (CattleLiveConstants.MEDIA_TYPE_RECORDING.equals(item.getMediaType())) {
				recordingCount++;
			}
			media.add(toMediaMap(item));
		}

		List<Map<String, Object>> eventList = new ArrayList<>();
		for (CattleLiveSessionEvent item : events) {
			Map<String, Object> eventMap = new LinkedHashMap<>();
			eventMap.put("eventId", item.getEventId());
			eventMap.put("eventType", item.getEventType());
			eventMap.put("actor", item.getActor());
			eventMap.put("eventDtm", item.getEventDtm());
			eventMap.put("details", item.getDetails());
			eventMap.put("ipAddress", item.getIpAddress());
			eventMap.put("userAgent", item.getUserAgent());
			eventList.add(eventMap);
		}

		Map<String, Object> map = new LinkedHashMap<>();
		map.put("cattleLiveSessionId", session.getLiveSessionId());
		map.put("sessionRef", session.getInviteTokenHint());
		map.put("cattleIntimationGenId", session.getCattleIntimationGenId());
		map.put("referenceNo", session.getReferenceNo());
		map.put("companyGenId", session.getCompanyGenId());
		map.put("surveyorName", session.getSurveyorName());
		map.put("surveyorMobile", session.getSurveyorMobile());
		map.put("surveyorLoginId", session.getSurveyorLoginId());
		map.put("createdBy", session.getCreatedBy());
		map.put("status", session.getStatus());
		map.put("expiryHours", session.getExpiryHours());
		map.put("expiresAt", session.getExpiresAt());
		map.put("createdDtm", session.getCreatedDtm());
		map.put("surveyorJoinedDtm", session.getSurveyorJoinedDtm());
		map.put("ownerJoinedDtm", session.getOwnerJoinedDtm());
		map.put("startedDtm", session.getStartedDtm());
		map.put("endedDtm", session.getEndedDtm());
		map.put("durationSeconds", session.getDurationSeconds());
		map.put("endReason", session.getEndReason());
		map.put("connectionStatus", session.getConnectionStatus());
		map.put("lastEventDtm", session.getLastEventDtm());
		map.put("photoCount", photoCount);
		map.put("recordingCount", recordingCount);
		map.put("ownerLatitude", session.getOwnerLatitude());
		map.put("ownerLongitude", session.getOwnerLongitude());
		map.put("ownerLocationAccuracy", session.getOwnerLocationAccuracy());
		map.put("ownerLocationDtm", session.getOwnerLocationDtm());
		map.put("media", media);
		map.put("events", eventList);

		// Lets the Live Verification tab offer a Copy link action for open
		// sessions. Terminal/expired links are never returned.
		boolean openAndNotExpired = CattleLiveConstants.OPEN_SESSION_STATUSES.contains(session.getStatus())
				&& (session.getExpiresAt() == null
						|| session.getExpiresAt().toInstant().isAfter(Instant.now()));
		if (openAndNotExpired && !isBlank(session.getInviteToken())) {
			map.put("inviteUrl", buildInviteUrl(session.getInviteToken()));
		}
		return map;
	}

	private Map<String, Object> toMediaMap(CattleLiveMedia item) {
		Map<String, Object> map = new LinkedHashMap<>();
		map.put("mediaId", item.getMediaId());
		map.put("mediaType", item.getMediaType());
		map.put("referenceNo", item.getReferenceNo());
		map.put("fileUuid", item.getFileUuid());
		map.put("originalName", item.getOriginalName());
		map.put("extension", item.getExtension());
		map.put("uploadType", item.getUploadType());
		map.put("sizeBytes", item.getSizeBytes());
		map.put("sha256", item.getSha256());
		map.put("capturedDtm", item.getCapturedDtm());
		map.put("segmentNo", item.getSegmentNo());
		map.put("durationSeconds", item.getDurationSeconds());
		map.put("uploadStatus", item.getUploadStatus());
		map.put("ownerLatitude", item.getOwnerLatitude());
		map.put("ownerLongitude", item.getOwnerLongitude());
		map.put("ownerLocationAccuracy", item.getOwnerLocationAccuracy());
		map.put("ownerLocationDtm", item.getOwnerLocationDtm());
		return map;
	}

	private Map<String, Object> toTokenMap(CattleLiveSession session, String token, String identity) {
		Map<String, Object> data = new LinkedHashMap<>();
		data.put("cattleLiveSessionId", session.getLiveSessionId());
		data.put("sessionRef", session.getInviteTokenHint());
		data.put("status", session.getStatus());
		data.put("livekitToken", token);
		data.put("livekitUrl", liveKitProperties.getLivekitUrl());
		data.put("roomName", roomName(session));
		data.put("identity", identity);
		data.put("expiresAt", session.getExpiresAt());
		data.put("ownerLatitude", session.getOwnerLatitude());
		data.put("ownerLongitude", session.getOwnerLongitude());
		data.put("ownerLocationAccuracy", session.getOwnerLocationAccuracy());
		data.put("ownerLocationDtm", session.getOwnerLocationDtm());
		return data;
	}

	private Map<String, Object> toStatusMap(CattleLiveSession session) {
		Map<String, Object> data = new LinkedHashMap<>();
		data.put("cattleLiveSessionId", session.getLiveSessionId());
		data.put("sessionRef", session.getInviteTokenHint());
		data.put("status", session.getStatus());
		data.put("expiresAt", session.getExpiresAt());
		data.put("endedDtm", session.getEndedDtm());
		data.put("durationSeconds", session.getDurationSeconds());
		data.put("endReason", session.getEndReason());
		return data;
	}

	private void markTerminal(CattleLiveSession session, String status, String endReason, String actor,
			String eventType, String details) {
		Timestamp end = now();
		session.setStatus(status);
		if (session.getEndedDtm() == null) {
			session.setEndedDtm(end);
		}
		session.setEndReason(endReason);
		session.setDurationSeconds(computeDuration(session, end));
		session.setLastEventDtm(end);
		sessionRepo.save(session);
		logEvent(session, eventType, actor, details, null, null);
		liveKitService.deleteRoom(roomName(session));
	}

	private boolean ensureNotExpired(CattleLiveSession session) {
		if (session.getExpiresAt() == null || !session.getExpiresAt().toInstant().isBefore(Instant.now())) {
			return false;
		}
		if (isTerminal(session.getStatus())) {
			return true;
		}
		markTerminal(session, CattleLiveConstants.STATUS_EXPIRED, CattleLiveConstants.END_REASON_LINK_EXPIRED,
				CattleLiveConstants.ACTOR_SYSTEM, CattleLiveConstants.EVENT_SESSION_EXPIRED, null);
		return true;
	}

	private Long computeDuration(CattleLiveSession session, Timestamp end) {
		Timestamp start = session.getStartedDtm() != null ? session.getStartedDtm() : session.getOwnerJoinedDtm();
		if (start == null || end == null) {
			return 0L;
		}
		long seconds = Duration.between(start.toInstant(), end.toInstant()).getSeconds();
		return Math.max(0L, seconds);
	}

	private long secondsUntilExpiry(CattleLiveSession session) {
		if (session.getExpiresAt() == null) {
			return CattleLiveConstants.ROOM_TOKEN_MAX_SECONDS;
		}
		long seconds = session.getExpiresAt().toInstant().getEpochSecond() - Instant.now().getEpochSecond();
		return Math.max(60L, seconds);
	}

	private String buildSurveyorDisplayName(CattleLiveSession session) {
		if (!isBlank(session.getSurveyorName())) {
			return session.getSurveyorName();
		}
		return "Surveyor";
	}

	private String roomName(CattleLiveSession session) {
		return "cattle-live-" + session.getSessionUuid();
	}

	private String buildInviteUrl(String token) {
		String base = liveKitProperties.getPublicBaseUrl();
		if (base == null || base.isBlank()) {
			base = "https://motosurvey.in";
		}
		while (base.endsWith("/")) {
			base = base.substring(0, base.length() - 1);
		}
		return base + "/misc/live/" + token;
	}

	private int normalizeExpiryHours(Integer requested) {
		int max = Math.max(CattleLiveConstants.MIN_EXPIRY_HOURS, liveKitProperties.getMaxExpiryHours());
		int value = requested == null ? liveKitProperties.getDefaultExpiryHours() : requested;
		if (value < CattleLiveConstants.MIN_EXPIRY_HOURS) {
			value = CattleLiveConstants.MIN_EXPIRY_HOURS;
		}
		if (value > max) {
			value = max;
		}
		return value;
	}

	private String newInviteToken() {
		byte[] bytes = new byte[32];
		SECURE_RANDOM.nextBytes(bytes);
		return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
	}

	private String randomNonce(int length) {
		byte[] bytes = new byte[length];
		SECURE_RANDOM.nextBytes(bytes);
		return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes).substring(0, length);
	}

	private String sha256Hex(String value) {
		try {
			MessageDigest digest = MessageDigest.getInstance("SHA-256");
			return HexFormat.of().formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
		} catch (Exception e) {
			throw new IllegalStateException("Unable to hash invite token", e);
		}
	}

	private void logEvent(CattleLiveSession session, String eventType, String actor, String details, String ipAddress,
			String userAgent) {
		CattleLiveSessionEvent event = new CattleLiveSessionEvent();
		event.setLiveSessionId(session.getLiveSessionId());
		event.setEventType(eventType);
		event.setActor(actor);
		event.setEventDtm(now());
		event.setDetails(details);
		event.setIpAddress(ipAddress);
		event.setUserAgent(userAgent);
		eventRepo.save(event);
	}

	private String jsonDetails(Object... pairs) {
		Map<String, Object> map = new LinkedHashMap<>();
		for (int i = 0; i + 1 < pairs.length; i += 2) {
			map.put(String.valueOf(pairs[i]), pairs[i + 1]);
		}
		try {
			return objectMapper.writeValueAsString(map);
		} catch (Exception e) {
			return null;
		}
	}

	private String extensionOf(String fileUuid) {
		if (fileUuid == null) {
			return null;
		}
		int dot = fileUuid.lastIndexOf('.');
		if (dot < 0 || dot == fileUuid.length() - 1) {
			return null;
		}
		String extension = fileUuid.substring(dot + 1);
		return extension.length() <= 10 ? extension : extension.substring(0, 10);
	}

	private Timestamp parseCapturedDtm(String value) {
		if (value == null || value.isBlank()) {
			return now();
		}
		try {
			return Timestamp.from(Instant.parse(value.trim()));
		} catch (Exception e) {
			try {
				return Timestamp.valueOf(value.trim().replace('T', ' ').replace("Z", ""));
			} catch (Exception ignored) {
				return now();
			}
		}
	}

	private String maskName(String name) {
		if (name == null || name.isBlank()) {
			return "********";
		}
		String trimmed = name.trim();
		if (trimmed.length() == 1) {
			return trimmed.charAt(0) + "***";
		}
		return trimmed.charAt(0) + "****" + trimmed.charAt(trimmed.length() - 1);
	}

	private String maskMobile(String mobile) {
		if (mobile == null || mobile.isBlank()) {
			return "**********";
		}
		String digits = mobile.replaceAll("[^0-9]", "");
		if (digits.length() <= 4) {
			return "******" + digits;
		}
		return "******" + digits.substring(digits.length() - 4);
	}

	private String normalizeClaimType(String claimType) {
		if (isBlank(claimType)) {
			return "CATTLE";
		}
		String normalized = claimType.trim().toUpperCase(Locale.ROOT);
		if ("PI".equals(normalized) || "VALUATION".equals(normalized) || "PRE-INSPECTION".equals(normalized)
				|| "PRE_INSPECTION".equals(normalized)) {
			return "INSPECTION";
		}
		if ("MISC".equals(normalized)) {
			return "CATTLE";
		}
		return normalized;
	}

	private ResolvedClaim resolveClaim(String claimType, Long claimId, String referenceNo) {
		String type = normalizeClaimType(claimType);
		if ("INSPECTION".equals(type)) {
			InspectionForm form = claimId != null ? inspectionFormRepo.findById(claimId).orElse(null) : null;
			if (form == null && !isBlank(referenceNo)) {
				form = inspectionFormRepo.findByReferenceNo(referenceNo);
			}
			return form != null ? fromInspection(form) : null;
		}
		if ("MOTOR".equals(type)) {
			UserSurveyorBasicDetails motor = claimId != null
					? userSurveyorBasicDetailsRepo.findById(claimId).orElse(null)
					: null;
			if (motor == null && !isBlank(referenceNo)) {
				motor = userSurveyorBasicDetailsRepo.findByReferenceNo(referenceNo);
			}
			return motor != null ? fromMotor(motor) : null;
		}
		CattleIntimationDetails cattle = claimId != null
				? cattleIntimationDetailsRepo.findById(claimId).orElse(null)
				: null;
		if (cattle == null && !isBlank(referenceNo)) {
			cattle = cattleIntimationDetailsRepo.findByReferenceNo(referenceNo);
		}
		if (cattle == null) {
			return null;
		}
		ResolvedClaim resolved = fromCattle(cattle);
		resolved.claimType = type;
		return resolved;
	}

	private ResolvedClaim resolveClaimForSession(CattleLiveSession session) {
		String referenceNo = session.getReferenceNo();
		if (!isBlank(referenceNo)) {
			CattleIntimationDetails cattle = cattleIntimationDetailsRepo.findByReferenceNo(referenceNo);
			if (cattle != null) {
				return fromCattle(cattle);
			}
			InspectionForm inspection = inspectionFormRepo.findByReferenceNo(referenceNo);
			if (inspection != null) {
				return fromInspection(inspection);
			}
			UserSurveyorBasicDetails motor = userSurveyorBasicDetailsRepo
					.findByReferenceNoAndCompanyGenId(referenceNo, session.getCompanyGenId());
			if (motor == null) {
				motor = userSurveyorBasicDetailsRepo.findByReferenceNo(referenceNo);
			}
			if (motor != null) {
				return fromMotor(motor);
			}
		}
		Long id = session.getCattleIntimationGenId();
		if (id != null) {
			CattleIntimationDetails cattle = cattleIntimationDetailsRepo.findById(id).orElse(null);
			if (cattle != null) {
				return fromCattle(cattle);
			}
			InspectionForm inspection = inspectionFormRepo.findById(id).orElse(null);
			if (inspection != null) {
				return fromInspection(inspection);
			}
			UserSurveyorBasicDetails motor = userSurveyorBasicDetailsRepo.findById(id).orElse(null);
			if (motor != null) {
				return fromMotor(motor);
			}
		}
		return null;
	}

	private ResolvedClaim fromCattle(CattleIntimationDetails claim) {
		ResolvedClaim resolved = new ResolvedClaim();
		resolved.claimType = "CATTLE";
		resolved.id = claim.getCattleIntimationGenId();
		resolved.companyGenId = claim.getCompanyGenId();
		resolved.referenceNo = claim.getReferenceNo();
		resolved.surveyorRegId = claim.getSurveyorRegId();
		resolved.surveyorLoginId = claim.getCreatedBy();
		resolved.surveyorName = claim.getSurveyor();
		resolved.surveyorMobile = claim.getSurveyorMobile();
		resolved.claimNo = claim.getClaimNo();
		resolved.policyNo = claim.getPolicyNo();
		resolved.assetDetail = claim.getAssetDetail();
		resolved.insurerName = claim.getInsurerName();
		resolved.insuredName = claim.getInsuredName();
		resolved.insuredMobile = claim.getInsuredMobile();
		resolved.placeLoss = claim.getPlaceLoss();
		resolved.dateLoss = claim.getDateLoss() != null ? claim.getDateLoss().toString() : null;
		resolved.lossTime = claim.getLossTime();
		resolved.createdBy = claim.getCreatedBy();
		return resolved;
	}

	private ResolvedClaim fromInspection(InspectionForm form) {
		ResolvedClaim resolved = new ResolvedClaim();
		resolved.claimType = "INSPECTION";
		resolved.id = form.getInspectionGenId();
		resolved.companyGenId = form.getCompanyGenId();
		resolved.referenceNo = form.getReferenceNo();
		resolved.surveyorRegId = form.getSurveyorRegId();
		resolved.surveyorLoginId = form.getCreatedBy();
		resolved.surveyorName = form.getSurveyor();
		resolved.surveyorMobile = form.getSurveyorMobile();
		resolved.claimNo = form.getReferenceNo();
		resolved.assetDetail = !isBlank(form.getRegistrationNumber()) ? form.getRegistrationNumber()
				: (!isBlank(form.getMake()) ? form.getMake() + (isBlank(form.getModel()) ? "" : " " + form.getModel())
						: null);
		resolved.insurerName = form.getInsurerName();
		resolved.insuredName = form.getOwnerName();
		resolved.insuredMobile = form.getOwnerPhone();
		resolved.placeLoss = form.getOwnerAddress();
		resolved.dateLoss = form.getAssignmentDate() != null ? form.getAssignmentDate().toString() : null;
		resolved.createdBy = form.getCreatedBy();
		return resolved;
	}

	private ResolvedClaim fromMotor(UserSurveyorBasicDetails motor) {
		ResolvedClaim resolved = new ResolvedClaim();
		resolved.claimType = "MOTOR";
		resolved.id = motor.getInsuranceClaimId();
		resolved.companyGenId = motor.getCompanyGenId();
		resolved.referenceNo = motor.getReferenceNo();
		resolved.surveyorRegId = motor.getSurveyorRegId();
		resolved.surveyorName = motor.getSurveyor();
		resolved.claimNo = motor.getClaimNo();
		resolved.policyNo = motor.getPolicyNo();
		resolved.assetDetail = motor.getAsset();
		resolved.insurerName = motor.getInsurerName();
		resolved.insuredName = motor.getInsuredName();
		resolved.insuredMobile = motor.getInsuredMobile() != null ? String.valueOf(motor.getInsuredMobile()) : null;
		resolved.placeLoss = motor.getAddress();
		resolved.dateLoss = motor.getDateOfloss() != null ? motor.getDateOfloss().toString() : null;
		resolved.lossTime = motor.getTimeOfloss();
		resolved.createdBy = motor.getCreatedBy();
		resolved.surveyorLoginId = motor.getCreatedBy();
		return resolved;
	}

	private static class ResolvedClaim {
		Long id;
		String claimType;
		String companyGenId;
		String referenceNo;
		Long surveyorRegId;
		String surveyorLoginId;
		String surveyorName;
		String surveyorMobile;
		String claimNo;
		String policyNo;
		String assetDetail;
		String insurerName;
		String insuredName;
		String insuredMobile;
		String placeLoss;
		String dateLoss;
		String lossTime;
		String createdBy;
	}

	private boolean isTerminal(String status) {
		return status != null && CattleLiveConstants.TERMINAL_SESSION_STATUSES.contains(status);
	}

	private boolean sameCompany(String claimCompanyGenId, String requestCompanyGenId) {
		return !isBlank(claimCompanyGenId) && !isBlank(requestCompanyGenId)
				&& claimCompanyGenId.equalsIgnoreCase(requestCompanyGenId);
	}

	private boolean validCoordinates(Double latitude, Double longitude) {
		return latitude != null && longitude != null && Double.isFinite(latitude) && Double.isFinite(longitude)
				&& latitude >= -90.0 && latitude <= 90.0 && longitude >= -180.0 && longitude <= 180.0;
	}

	private Double sanitizeAccuracy(Double accuracy) {
		return accuracy != null && Double.isFinite(accuracy) && accuracy >= 0.0 ? accuracy : null;
	}

	private boolean isBlank(String value) {
		return value == null || value.isBlank();
	}

	private Timestamp now() {
		return new Timestamp(System.currentTimeMillis());
	}

	private ResponseModel ok(String message, Object data) {
		ResponseModel response = new ResponseModel();
		response.setHttpStatus(HttpStatus.OK);
		response.setMessage(message);
		response.setData(data);
		return response;
	}

	private ResponseModel fail(HttpStatus status, String message) {
		ResponseModel response = new ResponseModel();
		response.setHttpStatus(status);
		response.setMessage(message);
		return response;
	}
}

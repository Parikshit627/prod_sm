package com.insuretech.survey.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.insuretech.survey.model.CattleLiveCreateSessionRequest;
import com.insuretech.survey.model.CattleLiveEventRequest;
import com.insuretech.survey.model.CattleLiveJoinRequest;
import com.insuretech.survey.model.CattleLiveLocationRequest;
import com.insuretech.survey.model.CattleLiveMediaRequest;
import com.insuretech.survey.model.CattleLiveSessionActionRequest;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.service.CattleLiveVerificationService;

import jakarta.servlet.http.HttpServletRequest;

/**
 * Live cattle video verification APIs. Surveyor endpoints live under
 * /cattle/live/sessions and reuse the platform identity parameters; owner
 * endpoints are token bound under /cattle/live/invite. Invite tokens are never
 * logged by this controller.
 */
@RestController
@RequestMapping("/cattle/live")
public class CattleLiveController {

	Logger log = LoggerFactory.getLogger(CattleLiveController.class);

	private final CattleLiveVerificationService cattleLiveVerificationService;

	public CattleLiveController(CattleLiveVerificationService cattleLiveVerificationService) {
		this.cattleLiveVerificationService = cattleLiveVerificationService;
	}

	@PostMapping("/sessions")
	public ResponseModel createSession(@RequestBody CattleLiveCreateSessionRequest request) {
		try {
			log.info("Request : Creating cattle live verification session for cattleIntimationGenId : {}",
					request != null ? request.getCattleIntimationGenId() : null);
			return cattleLiveVerificationService.createSession(request);
		} catch (Exception e) {
			log.error("Error while creating cattle live verification session : {}", e.getMessage());
			return error(e);
		}
	}

	@GetMapping("/sessions")
	public ResponseModel listSessions(@RequestParam Long cattleIntimationGenId,
			@RequestParam String companyGenId,
			@RequestParam(required = false) String claimType) {
		try {
			log.info("Request : Listing live verification sessions for claimId : {}, claimType : {}",
					cattleIntimationGenId, claimType);
			return cattleLiveVerificationService.listSessions(cattleIntimationGenId, companyGenId, claimType);
		} catch (Exception e) {
			log.error("Error while listing live verification sessions : {}", e.getMessage());
			return error(e);
		}
	}

	@GetMapping("/claim-info")
	public ResponseModel claimInfo(@RequestParam(required = false) Long claimId,
			@RequestParam(required = false) String claimType,
			@RequestParam(required = false) String companyGenId,
			@RequestParam(required = false) String referenceNo) {
		try {
			return cattleLiveVerificationService.claimInfo(claimType, claimId, companyGenId, referenceNo);
		} catch (Exception e) {
			log.error("Error while fetching live verification claim info : {}", e.getMessage());
			return error(e);
		}
	}

	@PostMapping("/sessions/{liveSessionId}/surveyor-token")
	public ResponseModel surveyorToken(@PathVariable Long liveSessionId,
			@RequestBody CattleLiveSessionActionRequest request) {
		try {
			log.info("Request : Creating surveyor token for cattle live session : {}", liveSessionId);
			return cattleLiveVerificationService.surveyorToken(liveSessionId, request);
		} catch (Exception e) {
			log.error("Error while creating surveyor token for live session {} : {}", liveSessionId, e.getMessage());
			return error(e);
		}
	}

	@PostMapping("/sessions/{liveSessionId}/revoke")
	public ResponseModel revokeSession(@PathVariable Long liveSessionId,
			@RequestBody CattleLiveSessionActionRequest request) {
		try {
			log.info("Request : Revoking cattle live session : {}", liveSessionId);
			return cattleLiveVerificationService.revokeSession(liveSessionId, request);
		} catch (Exception e) {
			log.error("Error while revoking cattle live session {} : {}", liveSessionId, e.getMessage());
			return error(e);
		}
	}

	@PostMapping("/sessions/{liveSessionId}/end")
	public ResponseModel endSession(@PathVariable Long liveSessionId,
			@RequestBody CattleLiveSessionActionRequest request) {
		try {
			log.info("Request : Ending cattle live session : {}", liveSessionId);
			return cattleLiveVerificationService.endSession(liveSessionId, request);
		} catch (Exception e) {
			log.error("Error while ending cattle live session {} : {}", liveSessionId, e.getMessage());
			return error(e);
		}
	}

	@PostMapping("/sessions/{liveSessionId}/events")
	public ResponseModel addEvent(@PathVariable Long liveSessionId,
			@RequestBody CattleLiveEventRequest request) {
		try {
			log.info("Request : Recording cattle live session event for session : {}", liveSessionId);
			return cattleLiveVerificationService.addEvent(liveSessionId, request);
		} catch (Exception e) {
			log.error("Error while recording cattle live session event {} : {}", liveSessionId, e.getMessage());
			return error(e);
		}
	}

	@PostMapping("/sessions/{liveSessionId}/media")
	public ResponseModel registerMedia(@PathVariable Long liveSessionId,
			@RequestBody CattleLiveMediaRequest request) {
		try {
			log.info("Request : Registering cattle live media for session : {}", liveSessionId);
			return cattleLiveVerificationService.registerMedia(liveSessionId, request);
		} catch (Exception e) {
			log.error("Error while registering cattle live media {} : {}", liveSessionId, e.getMessage());
			return error(e);
		}
	}

	@GetMapping("/invite/{token}")
	public ResponseEntity<ResponseModel> getInvite(@PathVariable String token) {
		try {
			return ResponseEntity.ok().cacheControl(CacheControl.noStore())
					.body(cattleLiveVerificationService.getInvite(token));
		} catch (Exception e) {
			log.error("Error while resolving cattle live invite : {}", e.getMessage());
			return ResponseEntity.ok().cacheControl(CacheControl.noStore())
					.body(error("Unable to process the invite link"));
		}
	}

	@PostMapping("/invite/{token}/join")
	public ResponseEntity<ResponseModel> joinInvite(@PathVariable String token,
			@RequestBody CattleLiveJoinRequest request, HttpServletRequest httpRequest) {
		try {
			String ipAddress = clientIp(httpRequest);
			String userAgent = httpRequest.getHeader("User-Agent");
			return ResponseEntity.ok().cacheControl(CacheControl.noStore())
					.body(cattleLiveVerificationService.joinInvite(token, request, ipAddress, userAgent));
		} catch (Exception e) {
			log.error("Error while joining cattle live invite : {}", e.getMessage());
			return ResponseEntity.ok().cacheControl(CacheControl.noStore())
					.body(error("Unable to join the live session"));
		}
	}

	@PostMapping("/invite/{token}/location")
	public ResponseEntity<ResponseModel> updateOwnerLocation(@PathVariable String token,
			@RequestBody CattleLiveLocationRequest request, HttpServletRequest httpRequest) {
		try {
			String ipAddress = clientIp(httpRequest);
			String userAgent = httpRequest.getHeader("User-Agent");
			return ResponseEntity.ok().cacheControl(CacheControl.noStore())
					.body(cattleLiveVerificationService.updateOwnerLocation(token, request, ipAddress, userAgent));
		} catch (Exception e) {
			log.error("Error while updating cattle live owner location : {}", e.getMessage());
			return ResponseEntity.ok().cacheControl(CacheControl.noStore())
					.body(error("Unable to update owner location"));
		}
	}

	@PostMapping("/webhook")
	public ResponseEntity<String> webhook(@RequestBody String body,
			@RequestHeader(value = "Authorization", required = false) String authorization) {
		boolean accepted = cattleLiveVerificationService.handleWebhook(body, authorization);
		if (!accepted) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("invalid webhook signature");
		}
		return ResponseEntity.ok("ok");
	}

	private String clientIp(HttpServletRequest request) {
		String forwarded = request.getHeader("X-Forwarded-For");
		if (forwarded != null && !forwarded.isBlank()) {
			String first = forwarded.split(",")[0].trim();
			if (!first.isBlank()) {
				return first.length() > 45 ? first.substring(0, 45) : first;
			}
		}
		String remote = request.getRemoteAddr();
		return remote != null && remote.length() > 45 ? remote.substring(0, 45) : remote;
	}

	private ResponseModel error(Exception e) {
		return error("Error : " + e.getLocalizedMessage());
	}

	private ResponseModel error(String message) {
		ResponseModel response = new ResponseModel();
		response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		response.setMessage(message);
		return response;
	}
}

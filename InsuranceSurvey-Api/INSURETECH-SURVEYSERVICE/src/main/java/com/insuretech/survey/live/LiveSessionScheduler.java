package com.insuretech.survey.live;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.insuretech.survey.service.CattleLiveVerificationService;

/**
 * Keeps cattle live sessions from lingering after their invite expires or after
 * both participants have gone away. Runs independently of the survey request
 * path; failures are logged and retried on the next tick.
 */
@Component
public class LiveSessionScheduler {

	Logger log = LoggerFactory.getLogger(LiveSessionScheduler.class);

	private final CattleLiveVerificationService cattleLiveVerificationService;

	public LiveSessionScheduler(CattleLiveVerificationService cattleLiveVerificationService) {
		this.cattleLiveVerificationService = cattleLiveVerificationService;
	}

	@Scheduled(initialDelay = 60000L, fixedDelay = 900000L)
	public void expireStaleSessions() {
		try {
			cattleLiveVerificationService.expireStaleSessions();
		} catch (Exception e) {
			log.error("Cattle live session expiry job failed : {}", e.getMessage());
		}
	}

	@Scheduled(initialDelay = 120000L, fixedDelay = 900000L)
	public void closeIdleSessions() {
		try {
			cattleLiveVerificationService.closeIdleSessions();
		} catch (Exception e) {
			log.error("Cattle live session idle-close job failed : {}", e.getMessage());
		}
	}
}

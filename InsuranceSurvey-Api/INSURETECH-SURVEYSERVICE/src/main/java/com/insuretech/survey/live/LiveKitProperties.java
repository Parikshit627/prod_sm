package com.insuretech.survey.live;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import lombok.Data;

@Data
@Component
public class LiveKitProperties {

	@Value("${LIVE_VERIFICATION_ENABLED:false}")
	private boolean enabled;

	@Value("${LIVEKIT_URL:}")
	private String livekitUrl;

	@Value("${LIVEKIT_API_URL:http://127.0.0.1:7880}")
	private String livekitApiUrl;

	@Value("${LIVEKIT_API_KEY:}")
	private String apiKey;

	@Value("${LIVEKIT_API_SECRET:}")
	private String apiSecret;

	@Value("${LIVE_PUBLIC_BASE_URL:https://motosurvey.in}")
	private String publicBaseUrl;

	@Value("${LIVE_DEFAULT_EXPIRY_HOURS:24}")
	private int defaultExpiryHours;

	@Value("${LIVE_MAX_EXPIRY_HOURS:72}")
	private int maxExpiryHours;

	@Value("${LIVE_SESSION_MAX_MINUTES:180}")
	private int sessionMaxMinutes;

	public boolean isConfigured() {
		return enabled && livekitUrl != null && !livekitUrl.isBlank() && apiKey != null && !apiKey.isBlank()
				&& apiSecret != null && !apiSecret.isBlank();
	}
}

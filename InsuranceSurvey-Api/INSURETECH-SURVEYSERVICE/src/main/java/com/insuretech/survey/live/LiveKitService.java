package com.insuretech.survey.live;

import java.nio.charset.StandardCharsets;

import java.security.MessageDigest;
import java.util.Base64;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import javax.crypto.SecretKey;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.insuretech.survey.constant.CattleLiveConstants;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

/**
 * Minimal LiveKit server integration. Tokens are hand-minted JWTs (HS256) and
 * room deletion goes through the Twirp RoomService HTTP API, so the survey
 * service does not depend on the LiveKit Java server SDK.
 */
@Service
public class LiveKitService {

	Logger log = LoggerFactory.getLogger(LiveKitService.class);

	private final LiveKitProperties properties;
	private final RestTemplate restTemplate;

	public LiveKitService(LiveKitProperties properties) {
		this.properties = properties;
		SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
		requestFactory.setConnectTimeout(2000);
		requestFactory.setReadTimeout(5000);
		this.restTemplate = new RestTemplate(requestFactory);
	}

	public boolean isConfigured() {
		return properties.isConfigured();
	}

	public String getPublicUrl() {
		return properties.getLivekitUrl();
	}

	public String createJoinToken(String roomName, String identity, String displayName, long ttlSeconds,
			boolean owner) {
		Map<String, Object> video = new LinkedHashMap<>();
		video.put("room", roomName);
		video.put("roomJoin", true);
		video.put("canPublish", true);
		video.put("canSubscribe", true);
		video.put("canPublishData", true);
		// The owner publishes camera + microphone; the surveyor only publishes
		// microphone so their camera never enters the evidence recording.
		video.put("canPublishSources", owner ? List.of("camera", "microphone") : List.of("microphone"));
		return buildToken(identity, displayName, video, ttlSeconds);
	}

	public String createRoomAdminToken(String roomName) {
		Map<String, Object> video = new LinkedHashMap<>();
		video.put("room", roomName);
		video.put("roomAdmin", true);
		// LiveKit RoomService.DeleteRoom checks roomCreate permission.
		video.put("roomCreate", true);
		return buildToken("server-" + roomName, "survey-service", video, 120L);
	}

	/**
	 * Best-effort room deletion. A failure here must not break the session state
	 * transition; LiveKit also drops empty rooms on its own.
	 */
	public void deleteRoom(String roomName) {
		if (!isConfigured() || roomName == null || roomName.isBlank()) {
			return;
		}
		try {
			String token = createRoomAdminToken(roomName);
			HttpHeaders headers = new HttpHeaders();
			headers.setBearerAuth(token);
			headers.setContentType(MediaType.APPLICATION_JSON);

			Map<String, Object> body = new LinkedHashMap<>();
			body.put("room", roomName);

			String url = properties.getLivekitApiUrl() + "/twirp/livekit.RoomService/DeleteRoom";
			ResponseEntity<String> response = restTemplate.postForEntity(url, new HttpEntity<>(body, headers),
					String.class);
			log.info("LiveKit room deletion requested for room {} status {}", roomName, response.getStatusCode());
		} catch (Exception e) {
			log.warn("LiveKit room deletion failed for room {} : {}", roomName, e.getMessage());
		}
	}

	/**
	 * Verifies a LiveKit webhook JWT: signature, issuer and body hash.
	 */
	public boolean verifyWebhook(String authorizationHeader, String body) {
		if (!isConfigured() || authorizationHeader == null || authorizationHeader.isBlank() || body == null) {
			return false;
		}
		String token = authorizationHeader.trim();
		if (token.regionMatches(true, 0, "Bearer ", 0, 7)) {
			token = token.substring(7).trim();
		}
		try {
			Claims claims = Jwts.parserBuilder().setSigningKey(signingKey()).build().parseClaimsJws(token).getBody();

			if (!properties.getApiKey().equals(claims.getIssuer())) {
				return false;
			}

			String expectedHash = claims.get("sha256", String.class);
			String actualHash = Base64.getEncoder().encodeToString(
					MessageDigest.getInstance("SHA-256").digest(body.getBytes(StandardCharsets.UTF_8)));

			return expectedHash != null && MessageDigest.isEqual(expectedHash.getBytes(StandardCharsets.UTF_8),
					actualHash.getBytes(StandardCharsets.UTF_8));
		} catch (Exception e) {
			log.warn("LiveKit webhook verification failed: {}", e.getMessage());
			return false;
		}
	}

	private String buildToken(String identity, String displayName, Map<String, Object> video, long ttlSeconds) {
		if (!isConfigured()) {
			throw new IllegalStateException("LiveKit is not configured");
		}
		Date now = new Date();
		long ttl = Math.max(60L, Math.min(ttlSeconds, CattleLiveConstants.ROOM_TOKEN_MAX_SECONDS));

		io.jsonwebtoken.JwtBuilder builder = Jwts.builder().setIssuer(properties.getApiKey()).setSubject(identity)
				.setId(UUID.randomUUID().toString()).setIssuedAt(now).setNotBefore(now)
				.setExpiration(new Date(now.getTime() + (ttl * 1000L))).claim("video", video);

		if (displayName != null && !displayName.isBlank()) {
			builder.claim("name", displayName);
		}

		return builder.signWith(signingKey(), SignatureAlgorithm.HS256).compact();
	}

	private SecretKey signingKey() {
		String secret = properties.getApiSecret();
		if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
			throw new IllegalStateException("LIVEKIT_API_SECRET must be at least 32 characters");
		}
		return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
	}
}

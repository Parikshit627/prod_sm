package com.insuretech.survey.constant;

import java.util.List;
import java.util.Set;

public class CattleLiveConstants {

	private CattleLiveConstants() {
	}

	public static final String STATUS_CREATED = "CREATED";
	public static final String STATUS_WAITING = "WAITING";
	public static final String STATUS_ACTIVE = "ACTIVE";
	public static final String STATUS_ENDED = "ENDED";
	public static final String STATUS_EXPIRED = "EXPIRED";
	public static final String STATUS_REVOKED = "REVOKED";

	public static final List<String> OPEN_SESSION_STATUSES = List.of(STATUS_CREATED, STATUS_WAITING, STATUS_ACTIVE);
	public static final List<String> TERMINAL_SESSION_STATUSES = List.of(STATUS_ENDED, STATUS_EXPIRED,
			STATUS_REVOKED);

	public static final String ACTOR_SURVEYOR = "SURVEYOR";
	public static final String ACTOR_OWNER = "OWNER";
	public static final String ACTOR_SYSTEM = "SYSTEM";

	public static final String EVENT_SESSION_CREATED = "SESSION_CREATED";
	public static final String EVENT_LINK_SHARED = "LINK_SHARED";
	public static final String EVENT_LINK_REVOKED = "LINK_REVOKED";
	public static final String EVENT_CONSENT_ACCEPTED = "CONSENT_ACCEPTED";
	public static final String EVENT_OWNER_JOINED = "OWNER_JOINED";
	public static final String EVENT_OWNER_LEFT = "OWNER_LEFT";
	public static final String EVENT_SURVEYOR_JOINED = "SURVEYOR_JOINED";
	public static final String EVENT_SURVEYOR_LEFT = "SURVEYOR_LEFT";
	public static final String EVENT_RECONNECTED = "RECONNECTED";
	public static final String EVENT_CONNECTION_QUALITY = "CONNECTION_QUALITY";
	public static final String EVENT_RECORDING_STARTED = "RECORDING_STARTED";
	public static final String EVENT_RECORDING_PAUSED = "RECORDING_PAUSED";
	public static final String EVENT_RECORDING_RESUMED = "RECORDING_RESUMED";
	public static final String EVENT_RECORDING_STOPPED = "RECORDING_STOPPED";
	public static final String EVENT_RECORDING_SEGMENT_SAVED = "RECORDING_SEGMENT_SAVED";
	public static final String EVENT_PHOTO_CAPTURED = "PHOTO_CAPTURED";
	public static final String EVENT_OWNER_LOCATION = "OWNER_LOCATION";
	public static final String EVENT_SESSION_ENDED = "SESSION_ENDED";
	public static final String EVENT_SESSION_EXPIRED = "SESSION_EXPIRED";

	public static final Set<String> CLIENT_EVENT_TYPES = Set.of(EVENT_LINK_SHARED, EVENT_RECORDING_STARTED,
			EVENT_RECORDING_PAUSED, EVENT_RECORDING_RESUMED, EVENT_RECORDING_STOPPED,
			EVENT_RECORDING_SEGMENT_SAVED, EVENT_PHOTO_CAPTURED, EVENT_CONNECTION_QUALITY, EVENT_RECONNECTED);

	public static final String MEDIA_TYPE_PHOTO = "PHOTO";
	public static final String MEDIA_TYPE_RECORDING = "RECORDING";

	public static final String UPLOAD_TYPE_IMAGES = "images";
	public static final String UPLOAD_TYPE_VIDEO = "video";

	public static final String UPLOAD_STATUS_UPLOADED = "UPLOADED";
	public static final String UPLOAD_STATUS_FAILED = "FAILED";

	public static final String CONNECTION_ONLINE = "ONLINE";
	public static final String CONNECTION_OFFLINE = "OFFLINE";
	public static final String CONNECTION_RECONNECTING = "RECONNECTING";

	public static final String END_REASON_SURVEYOR_ENDED = "SURVEYOR_ENDED";
	public static final String END_REASON_REVOKED = "REVOKED";
	public static final String END_REASON_LINK_EXPIRED = "LINK_EXPIRED";
	public static final String END_REASON_SUPERSEDED = "SUPERSEDED";
	public static final String END_REASON_ROOM_FINISHED = "ROOM_FINISHED";
	public static final String END_REASON_IDLE_TIMEOUT = "IDLE_TIMEOUT";

	public static final int MIN_EXPIRY_HOURS = 1;
	public static final int MAX_EXPIRY_HOURS = 72;
	public static final int DEFAULT_EXPIRY_HOURS = 24;

	public static final int MAX_PHOTOS_PER_SESSION = 20;
	public static final long MAX_RECORDING_SECONDS = 60L;

	public static final long ROOM_TOKEN_MAX_SECONDS = 6L * 60L * 60L;
}

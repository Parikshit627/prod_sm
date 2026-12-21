package com.insuretech.survey.entity;

import java.sql.Timestamp;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "cattle_live_session", schema = "cattledb")
@NamedQuery(name = "CattleLiveSession.findAll", query = "SELECT a FROM CattleLiveSession a")
public class CattleLiveSession {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "live_session_id")
	private Long liveSessionId;

	@Column(name = "session_uuid", nullable = false, unique = true)
	private UUID sessionUuid;

	@Column(name = "cattle_intimation_gen_id", nullable = false)
	private Long cattleIntimationGenId;

	@Column(name = "reference_no", length = 50)
	private String referenceNo;

	@Column(name = "company_gen_id", length = 50, nullable = false)
	private String companyGenId;

	@Column(name = "surveyor_reg_id")
	private Long surveyorRegId;

	@Column(name = "surveyor_login_id", length = 100)
	private String surveyorLoginId;

	@Column(name = "surveyor_name", length = 150)
	private String surveyorName;

	@Column(name = "surveyor_mobile", length = 15)
	private String surveyorMobile;

	@Column(name = "invite_token_hash", length = 64, nullable = false, unique = true)
	private String inviteTokenHash;

	@Column(name = "invite_token", length = 128)
	private String inviteToken;

	@Column(name = "invite_token_hint", length = 8)
	private String inviteTokenHint;

	@Column(name = "status", length = 20, nullable = false)
	private String status;

	@Column(name = "expiry_hours", nullable = false)
	private Integer expiryHours;

	@Column(name = "expires_at", nullable = false)
	private Timestamp expiresAt;

	@Column(name = "created_by", length = 100)
	private String createdBy;

	@Column(name = "created_dtm")
	private Timestamp createdDtm;

	@Column(name = "surveyor_joined_dtm")
	private Timestamp surveyorJoinedDtm;

	@Column(name = "owner_joined_dtm")
	private Timestamp ownerJoinedDtm;

	@Column(name = "started_dtm")
	private Timestamp startedDtm;

	@Column(name = "ended_dtm")
	private Timestamp endedDtm;

	@Column(name = "duration_seconds")
	private Long durationSeconds;

	@Column(name = "end_reason", length = 50)
	private String endReason;

	@Column(name = "connection_status", length = 20)
	private String connectionStatus;

	@Column(name = "last_event_dtm")
	private Timestamp lastEventDtm;

	@Column(name = "owner_latitude")
	private Double ownerLatitude;

	@Column(name = "owner_longitude")
	private Double ownerLongitude;

	@Column(name = "owner_location_accuracy")
	private Double ownerLocationAccuracy;

	@Column(name = "owner_location_dtm")
	private Timestamp ownerLocationDtm;
}

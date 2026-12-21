package com.insuretech.survey.entity;

import java.sql.Timestamp;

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
@Table(name = "cattle_live_session_event", schema = "cattledb")
@NamedQuery(name = "CattleLiveSessionEvent.findAll", query = "SELECT a FROM CattleLiveSessionEvent a")
public class CattleLiveSessionEvent {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "event_id")
	private Long eventId;

	@Column(name = "live_session_id", nullable = false)
	private Long liveSessionId;

	@Column(name = "event_type", length = 40, nullable = false)
	private String eventType;

	@Column(name = "actor", length = 20)
	private String actor;

	@Column(name = "event_dtm")
	private Timestamp eventDtm;

	@Column(name = "details", columnDefinition = "TEXT")
	private String details;

	@Column(name = "ip_address", length = 45)
	private String ipAddress;

	@Column(name = "user_agent", length = 255)
	private String userAgent;
}

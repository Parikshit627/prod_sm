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
@Table(name = "cattle_live_media", schema = "cattledb")
@NamedQuery(name = "CattleLiveMedia.findAll", query = "SELECT a FROM CattleLiveMedia a")
public class CattleLiveMedia {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "media_id")
	private Long mediaId;

	@Column(name = "live_session_id", nullable = false)
	private Long liveSessionId;

	@Column(name = "media_type", length = 10, nullable = false)
	private String mediaType;

	@Column(name = "reference_no", length = 50)
	private String referenceNo;

	@Column(name = "company_gen_id", length = 50)
	private String companyGenId;

	@Column(name = "file_uuid", length = 100, nullable = false)
	private String fileUuid;

	@Column(name = "original_name", length = 255)
	private String originalName;

	@Column(name = "extension", length = 10)
	private String extension;

	@Column(name = "upload_type", length = 10)
	private String uploadType;

	@Column(name = "size_bytes")
	private Long sizeBytes;

	@Column(name = "sha256", length = 64)
	private String sha256;

	@Column(name = "captured_dtm")
	private Timestamp capturedDtm;

	@Column(name = "segment_no")
	private Integer segmentNo;

	@Column(name = "duration_seconds")
	private Long durationSeconds;

	@Column(name = "upload_status", length = 15)
	private String uploadStatus;

	@Column(name = "created_by", length = 100)
	private String createdBy;

	@Column(name = "created_dtm")
	private Timestamp createdDtm;

	@Column(name = "owner_latitude")
	private Double ownerLatitude;

	@Column(name = "owner_longitude")
	private Double ownerLongitude;

	@Column(name = "owner_location_accuracy")
	private Double ownerLocationAccuracy;

	@Column(name = "owner_location_dtm")
	private Timestamp ownerLocationDtm;
}

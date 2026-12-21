package com.insuretech.survey.model;

import lombok.Data;

@Data
public class CattleLiveMediaRequest {

	private String companyGenId;
	private String userSurveyorLoginId;
	private String mediaType;
	private String fileUuid;
	private String originalName;
	private String extension;
	private String uploadType;
	private Long sizeBytes;
	private String sha256;
	private String capturedDtm;
	private Integer segmentNo;
	private Long durationSeconds;
	private Double ownerLatitude;
	private Double ownerLongitude;
	private Double ownerLocationAccuracy;
	private String ownerLocationDtm;
}

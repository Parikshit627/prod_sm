package com.insuretech.survey.model;

import lombok.Data;

@Data
public class CattleLiveCreateSessionRequest {

	private Long cattleIntimationGenId;
	/** Optional claim module: CATTLE/FIRE/ENGINEERING/MARINE, INSPECTION (PI/Valuation) or MOTOR. */
	private String claimType;
	private String companyGenId;
	private String userSurveyorLoginId;
	private Long surveyorRegId;
	private Integer expiryHours;
	private String createdBy;
}

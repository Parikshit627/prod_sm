package com.insuretech.survey.model;

import lombok.Data;

@Data
public class CattleLiveCreateSessionRequest {

	private Long cattleIntimationGenId;
	private String companyGenId;
	private String userSurveyorLoginId;
	private Long surveyorRegId;
	private Integer expiryHours;
	private String createdBy;
}

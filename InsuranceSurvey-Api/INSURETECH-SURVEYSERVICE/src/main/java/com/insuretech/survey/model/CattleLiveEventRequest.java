package com.insuretech.survey.model;

import lombok.Data;

@Data
public class CattleLiveEventRequest {

	private String companyGenId;
	private String userSurveyorLoginId;
	private String eventType;
	private String actor;
	private String connectionStatus;
	private String details;
}

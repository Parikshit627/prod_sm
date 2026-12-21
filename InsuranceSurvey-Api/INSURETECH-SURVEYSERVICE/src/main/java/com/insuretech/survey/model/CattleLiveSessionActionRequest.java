package com.insuretech.survey.model;

import lombok.Data;

@Data
public class CattleLiveSessionActionRequest {

	private String companyGenId;
	private String userSurveyorLoginId;
	private Long surveyorRegId;
}

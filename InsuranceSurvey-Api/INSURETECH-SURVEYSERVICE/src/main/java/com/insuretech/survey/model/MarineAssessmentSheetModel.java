package com.insuretech.survey.model;

import com.fasterxml.jackson.databind.JsonNode;

import lombok.Data;

@Data
public class MarineAssessmentSheetModel {

	private Long cattleIntimationGenId;

	private String referenceNo;

	private String companyGenId;

	private String tabName;

	private JsonNode tabData;
	
	private MarineAssessmentModel assessmentPanel;

	private String createdBy;
	private String updatedBy;
}

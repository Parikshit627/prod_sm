package com.misc.model;


import com.fasterxml.jackson.databind.JsonNode;
import lombok.Data;

@Data
public class EngineeringAssessmentSheetModel {

    private Long cattleIntimationGenId;

    private String referenceNo;

    private String companyGenId;

    private String tabName;

    private JsonNode tabData;

    private EngineeringAssessmentModel assessmentPanel;

    private String createdBy;
    private String updatedBy;
}
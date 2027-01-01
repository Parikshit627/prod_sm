package com.misc.fire.model;

import com.fasterxml.jackson.databind.JsonNode;

import lombok.Data;

@Data
public class FireFieldSurveyModel {

    private Long intimationGenId;
    private String referenceNo;
    private String companyGenId;
    private Boolean applicable;
    private JsonNode payload;
    private String createdBy;
    private String updatedBy;
}


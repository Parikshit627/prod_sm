package com.insuretech.survey.model;


import java.sql.Timestamp;

import com.fasterxml.jackson.databind.JsonNode;

import lombok.Data;

@Data
public class AiAnalysisHistoryModel {

    private Long analysisId;
    private String companyGenId;
    private Long insuranceGenId;
    private String referenceNo;
    private String vehicleNo;
    private String aiType;
    private String workflowName;
    private String requestSessionId;
    private String sourceFilename;
    private JsonNode requestPayload;
    private JsonNode responseJson;
    private String modelName;
    private String modelVersion;
    private String status;
    private String errorMessage;
    private Long processingTimeMs;
    private String createdBy;
    private Timestamp createdAt;
}
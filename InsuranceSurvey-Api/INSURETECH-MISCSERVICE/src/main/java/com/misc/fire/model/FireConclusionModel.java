package com.misc.fire.model;

import lombok.Data;

@Data
public class FireConclusionModel {

    private Long intimationGenId;
    private String referenceNo;
    private String companyGenId;
    private String formVersion;

    private String causeClassification;
    private String causeOfLoss;
    private String liabilityOpinion;
    private String liabilityReasons;
    private String salvageRecommendation;
    private String subrogation;
    private String policyCompliance;
    private String recommendations;
    private String overallRemarks;
    private String surveyorComment;
    private String declaration;

    private Double netAssessment;
    private String amountInWords;

    private String place;
    private String reportDate;
    private String createdBy;
    private String updatedBy;
}


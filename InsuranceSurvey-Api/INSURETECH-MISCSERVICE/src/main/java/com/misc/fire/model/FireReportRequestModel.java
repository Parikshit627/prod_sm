package com.misc.fire.model;

import lombok.Data;

@Data
public class FireReportRequestModel {

    private Long intimationGenId;
    private String companyGenId;
    private String mode = "final";
    private Boolean includePhotos = true;
    private Boolean includeDocuments = true;
    private String reportDate;
    private String surveyorName;
    private String surveyorLicense;
    private String section;
}


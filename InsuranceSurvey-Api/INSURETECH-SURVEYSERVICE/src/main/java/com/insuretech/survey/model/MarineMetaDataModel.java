package com.insuretech.survey.model;

import lombok.Data;
import java.sql.Timestamp;
//kishore
@Data
public class MarineMetaDataModel {
    private Long cattleIntimationGenId;
    private String referenceNo;
    private String companyGenId;
    private String createdBy;
    private String updatedBy;
    private String source;
    private String formVersion;
    private int totalCheckboxes;
    private String regCode;
}
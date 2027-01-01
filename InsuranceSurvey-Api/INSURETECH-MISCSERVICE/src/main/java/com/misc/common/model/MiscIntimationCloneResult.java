package com.misc.common.model;

import java.sql.Timestamp;

import lombok.Data;

@Data
public class MiscIntimationCloneResult {

    private Long intimationGenId;
    private String referenceNo;
    private String companyGenId;

    private Long tempRefGenId;
    private String tempReferenceNo;
    private Timestamp tempCreatedDtm;
    private String tempCreatedBy;
}

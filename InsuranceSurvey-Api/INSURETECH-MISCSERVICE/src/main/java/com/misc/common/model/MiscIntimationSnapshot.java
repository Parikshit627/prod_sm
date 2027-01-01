package com.misc.common.model;

import java.math.BigDecimal;
import java.sql.Timestamp;

import lombok.Data;

/**
 * Module-neutral view of the shared miscellaneous intimation master. Fire code
 * depends on this snapshot instead of the shared cattle-named entity.
 */
@Data
public class MiscIntimationSnapshot {

    private Long intimationGenId;
    private String referenceNo;
    private String companyGenId;
    private String claimNo;
    private String insuredName;
    private String insuredAddress;
    private String policyNo;
    private BigDecimal estimatedAmount;
    private String assetDetail;
    private Timestamp dateOfLoss;
    private Timestamp dateOfIntimation;
    private Timestamp dateOfSurvey;
    private String insurerName;
    private String deputingAddress;
    private String surveyor;
    private String placeOfLoss;
    private Integer currentStatus;
    private String createdBy;
    private String nonMotorType;
}

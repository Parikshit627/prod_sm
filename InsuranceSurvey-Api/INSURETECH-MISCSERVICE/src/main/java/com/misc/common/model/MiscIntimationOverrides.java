package com.misc.common.model;

import java.math.BigDecimal;
import java.sql.Timestamp;

import lombok.Data;

/**
 * Module-neutral overrides applied while cloning a shared intimation.
 */
@Data
public class MiscIntimationOverrides {

    private String insuredName;
    private String insuredAddress;
    private String policyNo;
    private String claimNo;
    private String insurerName;
    private String assetDetail;
    private BigDecimal estimatedAmount;
    private Timestamp dateLoss;
    private Timestamp dateIntimation;
    private String placeLoss;
    private String surveyor;
}

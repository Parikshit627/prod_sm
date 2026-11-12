package com.insuretech.survey.model;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@NoArgsConstructor
@AllArgsConstructor
@Setter
@Getter
@ToString
public class WorkshopPartsResponseModel {

    private Long id;

    private String companyGenId;
    private Long insurenceGenId;
    private String referenceNo;
    private String assetNumber;

    private Integer srNo;
    private Long assessmentPartId;
    private String partName;

    private BigDecimal estimated;
    private BigDecimal allowed;

    private String status;
    private String repairerComment;

    private Boolean action;
    private BigDecimal demandedAmount;

}
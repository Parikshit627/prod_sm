package com.misc.model;


import lombok.Data;

@Data
public class EngineeringAssessmentModel {

    // ================= Left Side =================
    private Double cost;
    private Double insurance;
    private Double freight;
    private Double freightOthers;
    private Double cif;
    private Double averagePercent;

    private String lossTypeSelect;
    private String excessBaseSelect;
    private Double excessPercent;
    private Double excessAmount;
    private Double minimumExcess;
    private String assessmentNotes;

    // ================= Right Side =================
    private Double grossLoss;

    private String depMethod;
    private Double valuationLossInput;

    private String salvageMethod;
    private Double salvage;

    private String lossMinMethod;
    private Double charges;

    private Double subtotal;

    private String averageClauseSelect;
    private Double averageClauseDeduction;

    private Double excessDeduction;

    private String otherDeductionType;
    private Double otherDeductible;

    private Double netAssessment;
    private String amountInWords;

    private MetaDataModel metaData;
}
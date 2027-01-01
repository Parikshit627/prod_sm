package com.misc.fire.model;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;

import lombok.Data;

@Data
public class FireAssessmentModel {

    private Long intimationGenId;
    private String referenceNo;
    private String companyGenId;
    private String formVersion;

    private Double grossLossBuilding;
    private Double grossLossPlant;
    private Double grossLossStock;
    private Double grossLossContents;
    private Double grossLossOthers;

    private Double depreciationBuilding;
    private Double depreciationPlant;
    private Double depreciationContents;

    private Double salvageBuilding;
    private Double salvagePlant;
    private Double salvageStock;
    private Double salvageContents;

    private Double totalGrossLoss;
    private Double totalDepreciation;
    private Double totalSalvage;
    private Double netLossBeforeDeductions;

    private Double professionalFees;
    private Double debrisRemoval;
    private Double temporaryRepairs;
    private Double otherAdditions;

    private Double policyExcess;
    private Double averageClauseDeduction;
    private Double otherDeductions;
    private Double netAssessment;
    private String amountInWords;

    private Double claimedAmount;
    private Double assessedValue;
    private Double sumInsured;

    private Boolean averageClauseOverride;
    private String overrideReason;
    private Boolean manualOverride;

    private String assessmentNotes;
    private String basisOfAssessment;

    private String createdBy;
    private String updatedBy;

    private List<SheetTab> sheets = new ArrayList<>();

    @Data
    public static class SheetTab {
        private String tabName;
        private JsonNode tabData;
        private Map<String, Object> summary = new LinkedHashMap<>();
    }
}


package com.misc.fire.entity;

import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "fire_assessment", schema = "cattledb")
public class FireAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "fire_assessment_gen_id")
    private Long fireAssessmentGenId;

    @Column(name = "intimation_gen_id", nullable = false)
    private Long intimationGenId;

    @Column(name = "company_gen_id")
    private String companyGenId;

    @Column(name = "reference_no")
    private String referenceNo;

    @Column(name = "form_version")
    private String formVersion;

    @Column(name = "gross_loss_building")
    private Double grossLossBuilding;

    @Column(name = "gross_loss_plant")
    private Double grossLossPlant;

    @Column(name = "gross_loss_stock")
    private Double grossLossStock;

    @Column(name = "gross_loss_contents")
    private Double grossLossContents;

    @Column(name = "gross_loss_others")
    private Double grossLossOthers;

    @Column(name = "depreciation_building")
    private Double depreciationBuilding;

    @Column(name = "depreciation_plant")
    private Double depreciationPlant;

    @Column(name = "depreciation_contents")
    private Double depreciationContents;

    @Column(name = "salvage_building")
    private Double salvageBuilding;

    @Column(name = "salvage_plant")
    private Double salvagePlant;

    @Column(name = "salvage_stock")
    private Double salvageStock;

    @Column(name = "salvage_contents")
    private Double salvageContents;

    @Column(name = "total_gross_loss")
    private Double totalGrossLoss;

    @Column(name = "total_depreciation")
    private Double totalDepreciation;

    @Column(name = "total_salvage")
    private Double totalSalvage;

    @Column(name = "net_loss_before_deductions")
    private Double netLossBeforeDeductions;

    @Column(name = "professional_fees")
    private Double professionalFees;

    @Column(name = "debris_removal")
    private Double debrisRemoval;

    @Column(name = "temporary_repairs")
    private Double temporaryRepairs;

    @Column(name = "other_additions")
    private Double otherAdditions;

    @Column(name = "policy_excess")
    private Double policyExcess;

    @Column(name = "average_clause_deduction")
    private Double averageClauseDeduction;

    @Column(name = "other_deductions")
    private Double otherDeductions;

    @Column(name = "net_assessment")
    private Double netAssessment;

    @Column(name = "amount_in_words", length = 500)
    private String amountInWords;

    @Column(name = "assessment_notes", length = 3000)
    private String assessmentNotes;

    @Column(name = "basis_of_assessment", length = 3000)
    private String basisOfAssessment;

    @Column(name = "claimed_amount")
    private Double claimedAmount;

    @Column(name = "assessed_value")
    private Double assessedValue;

    @Column(name = "sum_insured")
    private Double sumInsured;

    @Column(name = "average_clause_override")
    private Boolean averageClauseOverride;

    @Column(name = "override_reason", length = 1000)
    private String overrideReason;

    @Column(name = "manual_override")
    private Boolean manualOverride;

    @Column(name = "created_by")
    private String createdBy;

    @Column(name = "updated_by")
    private String updatedBy;

    @Column(name = "created_dtm")
    private Timestamp createdDtm;

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;
}




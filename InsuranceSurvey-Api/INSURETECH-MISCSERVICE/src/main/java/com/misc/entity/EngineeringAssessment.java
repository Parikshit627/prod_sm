package com.misc.entity;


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
@Table(name = "engineering_assessment" ,schema = "cattledb")
public class EngineeringAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "engineering_assessment_gen_id")
    private Long engineeringAssessmentGenId;

    @Column(name = "cattle_intimation_gen_id", nullable = false)
    private Long cattleIntimationGenId;

    @Column(name = "company_gen_id")
    private String companyGenId;

    @Column(name = "reference_no")
    private String referenceNo;

    @Column(name = "form_version")
    private String formVersion;

    // ================= Left Side =================
    @Column(name = "cost")
    private Double cost;

    @Column(name = "insurance")
    private Double insurance;

    @Column(name = "freight")
    private Double freight;

    @Column(name = "freight_others")
    private Double freightOthers;

    @Column(name = "cif")
    private Double cif;

    @Column(name = "average_percent")
    private Double averagePercent;

    @Column(name = "loss_type_select")
    private String lossTypeSelect;

    @Column(name = "excess_base_select")
    private String excessBaseSelect;

    @Column(name = "excess_percent")
    private Double excessPercent;

    @Column(name = "excess_amount")
    private Double excessAmount;

    @Column(name = "minimum_excess")
    private Double minimumExcess;

    @Column(name = "assessment_notes", length = 1000)
    private String assessmentNotes;

    // ================= Right Side =================
    @Column(name = "gross_loss")
    private Double grossLoss;

    @Column(name = "dep_method")
    private String depMethod;

    @Column(name = "valuation_loss_input")
    private Double valuationLossInput;

    @Column(name = "salvage_method")
    private String salvageMethod;

    @Column(name = "salvage")
    private Double salvage;

    @Column(name = "loss_min_method")
    private String lossMinMethod;

    @Column(name = "charges")
    private Double charges;

    @Column(name = "subtotal")
    private Double subtotal;

    @Column(name = "average_clause_select")
    private String averageClauseSelect;

    @Column(name = "average_clause_deduction")
    private Double averageClauseDeduction;

    @Column(name = "excess_deduction")
    private Double excessDeduction;

    @Column(name = "other_deduction_type")
    private String otherDeductionType;

    @Column(name = "other_deductible")
    private Double otherDeductible;

    @Column(name = "net_assessment")
    private Double netAssessment;

    @Column(name = "amount_in_words", length = 500)
    private String amountInWords;

    // Audit Metadata
    @Column(name = "created_by")
    private String createdBy;

    @Column(name = "updated_by")
    private String updatedBy;

    @Column(name = "created_dtm", insertable = false, updatable = false)
    private Timestamp createdDtm;

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;
}
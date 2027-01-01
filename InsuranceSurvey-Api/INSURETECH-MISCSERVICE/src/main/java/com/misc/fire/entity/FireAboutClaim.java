package com.misc.fire.entity;

import java.math.BigDecimal;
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
@Table(name = "fire_about_claim", schema = "cattledb")
public class FireAboutClaim {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "fire_about_claim_gen_id")
    private Long fireAboutClaimGenId;

    @Column(name = "intimation_gen_id", nullable = false, unique = true)
    private Long intimationGenId;

    @Column(name = "company_gen_id", length = 150)
    private String companyGenId;

    @Column(name = "reference_no", length = 100)
    private String referenceNo;

    @Column(name = "report_title", length = 300)
    private String reportTitle;

    @Column(name = "deputing_office", length = 300)
    private String deputingOffice;

    @Column(name = "deputing_office_address", length = 1000)
    private String deputingOfficeAddress;

    @Column(name = "underwriting_office", length = 300)
    private String underwritingOffice;

    @Column(name = "policy_holder", length = 500)
    private String policyHolder;

    @Column(name = "policy_holder_address", length = 1000)
    private String policyHolderAddress;

    @Column(name = "policy_no", length = 150)
    private String policyNo;

    @Column(name = "claim_no", length = 150)
    private String claimNo;

    @Column(name = "period_of_insurance", length = 300)
    private String periodOfInsurance;

    @Column(name = "sum_insured", precision = 18, scale = 2)
    private BigDecimal sumInsured;

    @Column(name = "relevant_sum_insured", precision = 18, scale = 2)
    private BigDecimal relevantSumInsured;

    @Column(name = "policy_type", length = 200)
    private String policyType;

    @Column(name = "finance_details", length = 500)
    private String financeDetails;

    @Column(name = "subject_matter", length = 1000)
    private String subjectMatter;

    @Column(length = 300)
    private String claimant;

    @Column(length = 1000)
    private String endorsement;

    @Column(name = "loss_revealed_date", length = 100)
    private String lossRevealedDate;

    @Column(name = "actual_time_of_loss", length = 100)
    private String actualTimeOfLoss;

    @Column(name = "place_of_loss", length = 1000)
    private String placeOfLoss;

    @Column(name = "person_present_at_loss", length = 500)
    private String personPresentAtLoss;

    @Column(name = "intimation_received", length = 300)
    private String intimationReceived;

    @Column(name = "survey_conducted", length = 300)
    private String surveyConducted;

    @Column(name = "representative_at_survey", length = 500)
    private String representativeAtSurvey;

    @Column(name = "location_of_loss", length = 1000)
    private String locationOfLoss;

    @Column(name = "nature_of_loss", length = 1000)
    private String natureOfLoss;

    @Column(name = "deputation", length = 500)
    private String deputation;

    @Column(name = "location_of_survey", length = 1000)
    private String locationOfSurvey;

    @Column(name = "notes_box1", columnDefinition = "TEXT")
    private String notesBox1;

    @Column(name = "additional_box1", columnDefinition = "TEXT")
    private String additionalBox1;

    @Column(name = "created_at")
    private Timestamp createdAt;

    @Column(name = "updated_at")
    private Timestamp updatedAt;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;
}


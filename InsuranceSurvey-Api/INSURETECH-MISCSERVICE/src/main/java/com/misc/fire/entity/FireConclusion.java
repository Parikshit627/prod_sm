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
@Table(name = "fire_conclusion", schema = "cattledb")
public class FireConclusion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "fire_conclusion_gen_id")
    private Long fireConclusionGenId;

    @Column(name = "intimation_gen_id", nullable = false)
    private Long intimationGenId;

    @Column(name = "reference_no")
    private String referenceNo;

    @Column(name = "company_gen_id")
    private String companyGenId;

    @Column(name = "form_version")
    private String formVersion;

    @Column(name = "net_assessment")
    private Double netAssessment;

    @Column(name = "amount_in_words", length = 500)
    private String amountInWords;

    @Column(name = "cause_of_loss", length = 3000)
    private String causeOfLoss;

    @Column(name = "cause_classification", length = 255)
    private String causeClassification;

    @Column(name = "liability_opinion", length = 30)
    private String liabilityOpinion;

    @Column(name = "liability_reasons", length = 3000)
    private String liabilityReasons;

    @Column(name = "salvage_recommendation", length = 3000)
    private String salvageRecommendation;

    @Column(length = 3000)
    private String subrogation;

    @Column(name = "policy_compliance", length = 3000)
    private String policyCompliance;

    @Column(length = 3000)
    private String recommendations;

    @Column(length = 3000)
    private String overallRemarks;

    @Column(name = "surveyor_comment", length = 3000)
    private String surveyorComment;

    @Column(name = "declaration", length = 3000)
    private String declaration;

    @Column(length = 150)
    private String place;

    @Column(name = "report_date", length = 50)
    private String reportDate;

    private String createdBy;
    private String updatedBy;
    private Timestamp createdDtm;
    private Timestamp updatedDtm;
    private String source;
}




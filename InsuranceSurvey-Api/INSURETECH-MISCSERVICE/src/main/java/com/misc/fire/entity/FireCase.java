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
@Table(name = "fire_case", schema = "cattledb")
public class FireCase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "intimation_gen_id", nullable = false, unique = true)
    private Long intimationGenId;

    @Column(name = "reference_no", nullable = false, length = 100)
    private String referenceNo;

    @Column(name = "company_gen_id", nullable = false, length = 150)
    private String companyGenId;

    @Column(name = "claim_ref_no", length = 100)
    private String claimRefNo;

    @Column(name = "insured_name", length = 255)
    private String insuredName;

    @Column(name = "policy_no", length = 100)
    private String policyNo;

    @Column(name = "sum_insured", precision = 18, scale = 2)
    private BigDecimal sumInsured;

    @Column(length = 150)
    private String occupancy;

    @Column(name = "peril_declared", length = 150)
    private String perilDeclared;

    @Column(name = "policy_form", length = 255)
    private String policyForm;

    @Column(name = "primary_peril", length = 150)
    private String primaryPeril;

    @Column(name = "secondary_peril", length = 150)
    private String secondaryPeril;

    @Column(name = "date_of_loss")
    private Timestamp dateOfLoss;

    @Column(name = "date_of_intimation")
    private Timestamp dateOfIntimation;

    @Column(length = 20)
    private String stage;

    @Column(length = 30)
    private String status;

    private Boolean submitted;

    @Column(name = "interview_mode")
    private Boolean interviewMode;

    @Column(name = "manual_override")
    private Boolean manualOverride;

    @Column(name = "completion_percent")
    private Integer completionPercent;

    @Column(name = "assigned_surveyor_id", length = 100)
    private String assignedSurveyorId;

    private Integer version;

    @Column(name = "created_at")
    private Timestamp createdAt;

    @Column(name = "updated_at")
    private Timestamp updatedAt;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;
}




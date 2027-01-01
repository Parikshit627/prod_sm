package com.misc.fire.model;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.HashMap;
import java.util.Map;

import lombok.Data;

@Data
public class FireCaseModel {

    private Long id;
    private Long intimationGenId;
    private String referenceNo;
    private String companyGenId;
    private String claimRefNo;
    private String insuredName;
    private String policyNo;
    private BigDecimal sumInsured;
    private String occupancy;
    private String perilDeclared;
    private String policyForm;
    private String primaryPeril;
    private String secondaryPeril;
    private Timestamp dateOfLoss;
    private Timestamp dateOfIntimation;
    private String stage;
    private String status;
    private Boolean submitted;
    private Boolean interviewMode;
    private Boolean manualOverride;
    private Integer completionPercent;
    private String assignedSurveyorId;
    private Integer version;
    private Timestamp createdAt;
    private Timestamp updatedAt;
    private String createdBy;
    private String updatedBy;

    private Map<String, Object> answers = new HashMap<>();
    private Map<String, Object> checklists = new HashMap<>();
    private Map<String, Object> dynRows = new HashMap<>();
}


package com.insuretech.survey.model;

import java.sql.Date;
import java.sql.Timestamp;
import lombok.Data;

@Data
public class AllModuleRequestResponseModel {
    private Long insuranceClaimId;
    private String referenceNo;
    private String department;
    private String insurerName;
    private String insurerAbbreviation;
    private String deputingOfficeName;
    private String policyNo;
    private String asset;
    private Date dateOfloss;
    private String insuredName;
    private String surveyor;
    private String branch;
    private String assignTo;
    private String createdBy; 
    private String companyGenId; // NEW FIELD
    private Integer currentStatus;
    private String status;
    private String type;
    private String surveyLocationName;
    private Timestamp createdDate;
    private Long estimateAmount;
    private Long provisionAmount;
    private String deputingOfficeAddress;
    private String deputingOfficeCode;
    private String surveyType;
    private Boolean docSubmitted;
    private String underwritingOfficeName;
    private String underwritingOfficeAddress;
    private String underwritingOfficeCode;

    // Cattle Constructor
    public AllModuleRequestResponseModel(Long insuranceClaimId, String referenceNo, String department, String insurerName,
            String deputingOfficeName, String policyNo, String asset, Date dateOfloss, String insuredName,
            String surveyor, String branch, String assignTo, String createdBy, String companyGenId, Integer currentStatus, String status,
            String type, Timestamp createdDate, String insurerAbbreviation, String surveyLocationName,Boolean docSubmitted) {
        this.insuranceClaimId = insuranceClaimId;
        this.referenceNo = referenceNo;
        this.department = department;
        this.insurerName = insurerName;
        this.deputingOfficeName = deputingOfficeName;
        this.policyNo = policyNo;
        this.asset = asset;
        this.dateOfloss = dateOfloss;
        this.insuredName = insuredName;
        this.surveyor = surveyor;
        this.branch = branch;
        this.assignTo = assignTo;
        this.createdBy = createdBy;
        this.companyGenId = companyGenId; 
        this.currentStatus = currentStatus;
        this.status = status;
        this.type = type;
        this.createdDate = createdDate;
        this.insurerAbbreviation = insurerAbbreviation;
        this.surveyLocationName = surveyLocationName;
        this.docSubmitted=docSubmitted;
    }

 // Cattle Constructor with office details
    public AllModuleRequestResponseModel(
            Long insuranceClaimId,
            String referenceNo,
            String department,
            String insurerName,
            String deputingOfficeName,
            String deputingOfficeCode,
            String deputingOfficeAddress,
            String underwritingOfficeName,
            String underwritingOfficeCode,
            String underwritingOfficeAddress,
            String policyNo,
            String asset,
            Date dateOfloss,
            String insuredName,
            String surveyor,
            String branch,
            String assignTo,
            String createdBy,
            String companyGenId,
            Integer currentStatus,
            String status,
            String type,
            Timestamp createdDate,
            String insurerAbbreviation,
            String surveyLocationName,
            String workshopName,
            Boolean docSubmitted) {

        this.insuranceClaimId = insuranceClaimId;
        this.referenceNo = referenceNo;
        this.department = department;
        this.insurerName = insurerName;
        this.deputingOfficeName = deputingOfficeName;
        this.deputingOfficeCode = deputingOfficeCode;
        this.deputingOfficeAddress = deputingOfficeAddress;
        this.underwritingOfficeName = underwritingOfficeName;
        this.underwritingOfficeCode = underwritingOfficeCode;
        this.underwritingOfficeAddress = underwritingOfficeAddress;
        this.policyNo = policyNo;
        this.asset = asset;
        this.dateOfloss = dateOfloss;
        this.insuredName = insuredName;
        this.surveyor = surveyor;
        this.branch = branch;
        this.assignTo = assignTo;
        this.createdBy = createdBy;
        this.companyGenId = companyGenId;
        this.currentStatus = currentStatus;
        this.status = status;
        this.type = type;
        this.createdDate = createdDate;
        this.insurerAbbreviation = insurerAbbreviation;
        this.surveyLocationName = surveyLocationName;
        this.docSubmitted = docSubmitted;
    }
    // Motor Constructor
    public AllModuleRequestResponseModel(
        Long insuranceClaimId,
        String referenceNo,
        String department,
        String insurerName,
        String deputingOfficeName,
        String policyNo,
        String asset,
        Date dateOfloss,
        String insuredName,
        String surveyor,
        String branch,
        String assignTo,
        String createdBy,
        String companyGenId,
        Integer currentStatus,
        String status,
        String type,
        Timestamp createdDate,
        Long estimateAmount,
        Long provisionAmount,
        String deputingOfficeAddress,
        String deputingOfficeCode,
        String underwritingOfficeName,
        String underwritingOfficeAddress,
        String underwritingOfficeCode,
        String insurerAbbreviation,
        String surveyLocationName,
        String surveyType,
        Boolean docSubmitted) {

    this.insuranceClaimId = insuranceClaimId;
    this.referenceNo = referenceNo;
    this.department = department;
    this.insurerName = insurerName;
    this.deputingOfficeName = deputingOfficeName;
    this.policyNo = policyNo;
    this.asset = asset;
    this.dateOfloss = dateOfloss;
    this.insuredName = insuredName;
    this.surveyor = surveyor;
    this.branch = branch;
    this.assignTo = assignTo;
    this.createdBy = createdBy;
    this.companyGenId = companyGenId;
    this.currentStatus = currentStatus;
    this.status = status;
    this.type = type;
    this.createdDate = createdDate;
    this.estimateAmount = estimateAmount;
    this.provisionAmount = provisionAmount;
    this.deputingOfficeAddress = deputingOfficeAddress;
    this.deputingOfficeCode = deputingOfficeCode;
    this.underwritingOfficeName = underwritingOfficeName;
    this.underwritingOfficeAddress = underwritingOfficeAddress;
    this.underwritingOfficeCode = underwritingOfficeCode;
    this.insurerAbbreviation = insurerAbbreviation;
    this.surveyLocationName = surveyLocationName;
    this.surveyType = surveyType;
    this.docSubmitted = docSubmitted;
}
}
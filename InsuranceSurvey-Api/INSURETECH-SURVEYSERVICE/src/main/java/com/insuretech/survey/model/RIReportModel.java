package com.insuretech.survey.model;

import lombok.Data;

@Data
public class RIReportModel {

    private String referenceNo;
    private String reportDate;
    private String licenseNumber;
    private String licenseValidity;
    private String phoneNo;
    private String companyEmail;
    private String otherRefNo;

    private String insurer;
    private String deputingAddress;
    private String insuredName;
    private String policyNo;
    private String claimNo;
    private String asset;

    private String chassisNo;
    private String motorNo;
    private String makeVariant;
    private String model;

    private String dateOfLoss;
    private String address;
    private String workshop;
    private String dateOfIntimation;
    private String permitValidity;

    private String surveyorName;
    private String surveyorContact;

    private String signatureImage;

    private String jasperHtml;
}
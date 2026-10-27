package com.insuretech.survey.model;


import java.sql.Timestamp;

import lombok.Data;

@Data
public class ILAModel {
	    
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
	    private String companyGenId;
	    private Long insurenceGenId;
	    private String surveyorName;
	    private String surveyorContact;
	    

private String partsEstimated;
private String partsToSettle;
private String partsRemark;

private String labourEstimated;
private String labourToSettle;
private String labourRemark;

private String paintEstimated;
private String paintToSettle;
private String paintRemark;

private String totalEstimated;
private String totalToSettle;

private String allowedSurveyor;
private String demandedWorkshop;
private String ilaStatus;
	    private String share_token;
	    private String workshop_status;
	    private String signatureImage;
	    private String jasperHtml;
	    
	    private String workshopRepresentativeName;
	    private String workshopManagerDesignation;
	    private String workshopManagerMobile;
	    private Timestamp workshopResponseDateTime;
	    private Boolean workshopConfirmation;
	    private String workshopResponseNote;
}

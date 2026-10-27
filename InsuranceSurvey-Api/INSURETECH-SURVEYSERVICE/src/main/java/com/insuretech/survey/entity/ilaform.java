package com.insuretech.survey.entity;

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
@Table(name = "ila_form", schema = "insuredb")
public class ilaform {

	
	 @Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	    @Column(name = "ila_gen_id")
	    private Long ilaGenId;

	    @Column(name = "reference_no")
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
	    private String share_token;
	    private String workshop_status;
	    private String ilaStatus;
	    @Column(name = "signature_image", columnDefinition = "TEXT")
	    private String signatureImage;

	    @Column(name = "jasper_html", columnDefinition = "TEXT")
	    private String jasperHtml;

	    @Column(name = "workshop_representative_name")
	    private String workshopRepresentativeName;

	    @Column(name = "workshop_manager_designation")
	    private String workshopManagerDesignation;

	    @Column(name = "workshop_manager_mobile")
	    private String workshopManagerMobile;

	    @Column(name = "workshop_response_datetime")
	    private Timestamp workshopResponseDateTime;

	    @Column(name = "workshop_confirmation")
	    private Boolean workshopConfirmation;
	    
	    @Column(name = "workshop_response_note", columnDefinition = "TEXT")
	    private String workshopResponseNote; 
	    
	    private String companyGenId;
	    private Long insurenceGenId;
	    
	    @Column(name = "created_dtm", updatable = false)
	    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

	    @Column(name = "updated_dtm")
	    private Timestamp updatedDtm;

	    @Column(name = "created_by", length = 100)
	    private String createdBy;

	    @Column(name = "updated_by", length = 100)
	    private String updatedBy;
}

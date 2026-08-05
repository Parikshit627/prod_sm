package com.misc.model;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.List;

import jakarta.persistence.Column;
import lombok.Data;

@Data
public class InspectionDetailModel {

	
	private Timestamp assignmentDate;
	private String assignmentTime;
	
	/* ---------- Case & Assignment ---------- */
	private String caseType;
	private String assignmentSource;
	private String vehicleCategory;
	private String assigningBank;
	private String assigningBankName;
	private String assigningBankAddress;
	private String assigningBankIfsc;
	private Boolean previousInsured;
	private String previousAssigningBankName;
	private Boolean hypothecation;
	private String hypothecatingBank;
	
	/* ---------- Owner Details ---------- */
	private String ownerName;
	private String ownerPhone;
	private String ownerAddress;
	
	/* ---------- Vehicle Specifications ---------- */
	
	private String registrationNumber;
	private String tempRegNumber;
	private Timestamp registrationDate;
	private String chassisNumber;
	private String engineNumber;
	private String odometer;
	private String make;
	private String model ;
	private String variant;
	private String year;
	private String bodyType;
	private String fuelType;
	private String  color;
	
	/* ---------- Officer & Surveyor Details ---------- */

	private Long branchId;
	private String branch;
	private Long surveyorRegId;
	private String surveyor;
	private String surveyorMobile;
	private String 	surveyorSignUUID;
	private String surveyorEmail;
	private Long backOfficerRegId;
	private String backOfficer;
	private String backOfficerMobile;
	private String backOfficerEmail;
	private Integer currentStatus;
	private Boolean docSubmitted;
	
private List<InspectionCommentsModel> inspectionCommentsModel;
	
private MetaDataModel metaData;
}

package com.misc.entity;

import java.math.BigDecimal;
import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "inspection_form", schema = "cattledb")
@NamedQuery(name = "InspectionForm.findAll", query = "SELECT a FROM InspectionForm a")
public class InspectionForm {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long InspectionGenId;
	private Timestamp assignmentDate;
	private String assignmentTime;
	
	/* ---------- Case & Assignment ---------- */
	private String caseType;
	private String assignmentSource;
	private String vehicleCategory;
	@Column(name = "insurer", length = 20)
	private String assigningBank;
	@Column(name = "insurer_name", length = 150)
	private String assigningBankName;
	@Column(name = "insurer_address", length = 150)
	private String assigningBankAddress;
	@Column(name = "bank_ifsc")
	private String assigningBankIfsc;
	@Column(name = "previous_insured")
	private Boolean previousInsured;
	@Column(name = "previous_insurer_name", length = 150)
	private String previousAssigningBankName;
	@Column(name = "hypothecation")
	private Boolean hypothecation;
	@Column(name = "hypothecating_bank_name", length = 150)
	private String hypothecatingBank;
	
	/* ---------- Owner Details ---------- */
	@Column(name = "owner_name", length = 150)
	private String ownerName;
	@Column(name = "owner_phone", length = 150)
	private String ownerPhone;
	@Column(name = "owner_address", length = 150)
	private String ownerAddress;
	
	/* ---------- Vehicle Specifications ---------- */
	
	@Column(name = "registration_number", length = 150)
	private String registrationNumber;
	@Column(name = "temp_reg_number", length = 150)
	private String tempRegNumber;
	private Timestamp registrationDate;
	private String chassisNumber;
	private String EngineNumber;
	private String Odometer ;
	private String make;
	private String model ;
	private String variant;
	private String year;
	private String bodyType;
	private String fuelType;
	private String  color;
	
	/* ---------- Officer & Surveyor Details ---------- */

	@Column(name = "branch_id")
	private Long branchId;
	
	@Column(name = "branch", length = 100)
	private String branch;

	@Column(name = "surveyor_reg_id")
	private Long surveyorRegId;
	
	@Column(name = "surveyor", length = 100)
	private String surveyor;

	@Column(name = "surveyor_mobile", length = 15)
	private String surveyorMobile;

	@Column(name = "surveyor_email", length = 100)
	private String surveyorEmail;

	@Column(name = "back_officer_reg_id")
	private Long backOfficerRegId;
	
	@Column(name = "back_officer", length = 100)
	private String backOfficer;

	@Column(name = "back_officer_mobile", length = 15)
	private String backOfficerMobile;

	@Column(name = "back_officer_email", length = 100)
	private String backOfficerEmail;

	@Column(name = "current_status")
	private Integer currentStatus;
	
	@Column(name = "doc_submitted")
	private Boolean docSubmitted;
	
	private String companyGenId;
	
	private String referenceNo;

	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());
	private Timestamp updatedDtm;

	private String createdBy;
	private String updatedBy;
	
	
}

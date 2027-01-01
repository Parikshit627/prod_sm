package com.insuretech.survey.entity;

import java.io.Serializable;
import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

/**
 * Read-only view of PI / Valuation inspection records stored in
 * cattledb.inspection_form (owned by the misc service). Used so Live
 * Verification can also be generated for PI and Valuation cases.
 */
@Data
@Entity
@Table(name = "inspection_form", schema = "cattledb")
public class InspectionForm implements Serializable {
	private static final long serialVersionUID = 1L;

	@Id
	@Column(name = "inspection_gen_id")
	private Long inspectionGenId;

	@Column(name = "case_type")
	private String caseType;

	@Column(name = "insurer_name", length = 150)
	private String insurerName;

	@Column(name = "owner_name", length = 150)
	private String ownerName;

	@Column(name = "owner_phone", length = 150)
	private String ownerPhone;

	@Column(name = "owner_address", length = 150)
	private String ownerAddress;

	@Column(name = "registration_number", length = 150)
	private String registrationNumber;

	private String make;
	private String model;
	private String variant;
	private String year;

	@Column(name = "surveyor_reg_id")
	private Long surveyorRegId;

	@Column(name = "surveyor", length = 100)
	private String surveyor;

	@Column(name = "surveyor_mobile", length = 15)
	private String surveyorMobile;

	@Column(name = "company_gen_id")
	private String companyGenId;

	@Column(name = "reference_no")
	private String referenceNo;

	@Column(name = "created_by")
	private String createdBy;

	@Column(name = "created_dtm")
	private Timestamp createdDtm;

	@Column(name = "assignment_date")
	private Timestamp assignmentDate;
}

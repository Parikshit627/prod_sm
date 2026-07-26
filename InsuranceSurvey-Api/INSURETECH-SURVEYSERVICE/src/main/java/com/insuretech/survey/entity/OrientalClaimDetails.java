package com.insuretech.survey.entity;

import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@AllArgsConstructor
@Setter
@Getter
@Entity
@Table(name = "oriental_claim_details", schema = "insuredb")
@NamedQuery(name = "OrientalClaimDetails.findAll", query = "SELECT a FROM OrientalClaimDetails a")

public class OrientalClaimDetails {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long orientalClaimDetailsGenId;

	private String claimNumber;
	private String policyNumber;
	private String policyType;
	private String policyStartDate;
	private String policyEndDate;
	private String insuredName;
	private String vehicleRegistrationNumber;
	private String vehicleMake;
	private String vehicleRegistrationDate;
	private String vehicleChasisNumber;
	private String vehicleYearOfManufacture;
	private String vehicleModel;
	private String vehicleEngineNumber;
	private String vehicleCubicCapacity;
	private String dateOfLoss;
	private String dateOfIntimation;
	private String delayInIntimationDays;
	private String closeProximity;
	private String sec64VbConfirmed;
	private String nillDepreciationCover;
	private String ageOfVehicle;
	private String lossDescription;
	private String driverName;
	private String licenseNo;
	private String licenseType;
	private String validFrom;
	private String validUpTo;
	private String issuingRto;
	private String relationshipOfDriver;
	private String thirdPartyInvolved;
	private String nameOfTheWorkshop;
	private String workshopEstimateAmount;
	private String supplierEstimateDate;
	private String invoiceNumber;
	private String workshopInvoiceDate;
	private String wokshopInvoiceAmount;
	private String gstNumber;
	private String claimStatus;
	private String cpoCode;
	private String assignedTo;
	private String dealingOffrEmailId;

	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

	private Timestamp updatedDtm;

	private String createdBy;
	private String updatedBy;
}

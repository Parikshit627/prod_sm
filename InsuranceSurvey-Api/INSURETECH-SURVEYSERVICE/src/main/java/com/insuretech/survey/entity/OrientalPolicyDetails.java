package com.insuretech.survey.entity;

import java.sql.Timestamp;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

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
@Table(name = "oriental_policy_details", schema = "insuredb")
@NamedQuery(name = "OrientalPolicyDetails.findAll", query = "SELECT a FROM OrientalPolicyDetails a")
@JsonIgnoreProperties(ignoreUnknown = true)
public class OrientalPolicyDetails {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long orientalPolicyDetailsGenId;
	
	
	private String policyHolderDivnCode;
    private String policyHolderDeptCode;
    private String policyHolderSrcType;
    private String policyHolderSrcCode;
    private String policyHolderProdCode;
    private String policyHolderCustomerCode;
    private String policyHolderAssrCode;
    private String policyHolderAssrName;

    private String policyHolderAddrLine1;
    private String policyHolderAddrLine2;
    private String policyHolderAddrLine3;

    private String policyHolderTelNumber;
    private String policyHolderFaxNumber;
    private String policyHolderEmailId;

    private String policyHolderState;
    private String policyHolderDistrict;
    private String policyHolderTaluk;
    private String village;
    private String pinCode;

    private String number;
    private String policyStartDate;
    private String policyEndDate;
    private String premiumLc1;
    private String type;
    private String claimNumber;

    private String hypothecationYesNo;
    private String quotationNumber;
    private String renewalPolicyNumber;
    private String premiumCalcType;
    private String status;

    private String claimNumberAlt;
    private String modeOfPayment;
    private String underwritingYear;
    private String createdBy;
    private String createdDate;
    private String updateBy;
    private String updateDate;

    private String addressState;
    private String renewalYesNo;
    private String doNotRenewYesNo;

    private String vehicleCode;
    private String praihCode11;
    private String praiDesc16;
    private String typeOfFuel;
    private String praiDesc17;

    private String manufacturer;
    private String praiDesc10;
    private String make;
    private String praiDesc11;

    private String engineCapacity;
    private String seatingCapacity;
    private String color;

    private String registrationNumber;
    private String engineNumber;
    private String chassisNumber;

    private String dateOfInvoice;
    private String dateOfRegistration;

    private String age;
    private String model;

    private String rtoCode;
    private String rtoName;
    private String rtoCity;

    private String geographicalArea;
    private String voluntaryExcess;

    private String vehicleCategory;
    private String vehicleType;

    private String declarationForNcb;
    private String nilDepreciation;

    private String personalEffects;
    private String si;

    private String ageMonths;
	
	private Timestamp logCreatedDtm = new Timestamp(System.currentTimeMillis());

	private Timestamp logUpdatedDtm;

	private String logCreatedBy;
	private String logUpdatedBy;
}

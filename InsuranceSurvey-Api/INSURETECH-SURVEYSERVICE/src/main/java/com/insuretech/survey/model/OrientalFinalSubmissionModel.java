package com.insuretech.survey.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@NoArgsConstructor
@AllArgsConstructor
@Setter
@Getter
@ToString
public class OrientalFinalSubmissionModel {
	
//	private String referenceNo;
	
	private String surveyorCode;
    private String surveyorAppointedDate;
    private String surveyorLicenseNo;
    private String claimType;
    private String reimbursementType;
    private String cpoCode;
    private String dealingOffrEmailId;

    private String policyNumber;
    private String policyType;
    private String policyStartDate;
    private String policyEndDate;

    private String insuredName;
    private String vehicleRegistrationNumber;
    private String vehicleMake;
    private String makeCode;
    private String modelCode;
    private String vehicleModel;
    private String vehicleRegistrationDate;
    private String vehicleChasisNumber;
    private String vehicleYearOfManufacture;
    private String vehicleEngineNumber;
    private String vehicleCubicCapacity;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime  dateOfLoss;
    private String claimNo;
    private String claimIntDate;
    private String delayInIntimationDays;

    private Boolean closeProximity;
    private Boolean sec64Confirmed;
    private Boolean nilDepreciationCover;
    private Integer ageMonth;

    private String lossDescription;

    // Driver details
    private String driverPincode;
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime driverDateOfBirth;
    private String driverQualification;
    private String driverAddress;
    private String driverChargesField;
    private String driverCountry;
    private String driverState;
    private String driverCity;

    private String driverLicenseTypeCode;
    private String driverLicenseBadgeNo;
    private String driverLicenseBadgeIssuingDate;

    private String vehicleRtoCode;
    private String vehicleRtoDesc;

    private String driverLicenseNoOne;
    private String driverLicenseNoTwo;
    private String driverLicenseNoThree;

    private String driverName;
    private String licenseNo;
    private String licenseType;
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime validFrom;
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime validUpTo;
    private String issueingRto;
    private String relationshipOfDriver;

    private Boolean thirdPartyInvolved;

    // Workshop
    private String nameOfWorkshop;
    private BigDecimal workshopEstimateAmount;
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime workshopEstimateDate;
    private String workshopGst;

    // Surveyor
    private String surveyorName;
    private String surveyorEmail;
    private String surveyorMobile;
    private String surveyorAddress;
    private String surveyorPanNo;

    private String policyTypeCode;

    // Vehicle additional
    private String typeOfBody;
    private String classOfVehicle;
    private String unladenWeight;
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime roadTaxPaidUpTo;
    private String colorOfVehicle;
    private String typeOfFuel;
    private String registeredLadenWeight;
    private String seatingCarryingCapacity;
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime fitnessValidUpTo;

    private String permitNumber;
    private String typeOfPermit;
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime permitValidUpTo;
    private String autorizationNumber;
    private String  validatityOfAuthorization;
    private String areaOfOperation;

    private List<OrientalCoverRequest> coverRequestList;

    private String dateOfSurvey;
    private String timeOfSurvey;
    private String typeOfSettlement;
    private String placeOfSurvey;

    private Boolean surveyCompleted;
    private Boolean drivingLicenseApplicable;
    private Boolean drivingLicenseRcVerified;
    private String drivingLicenseRcVerifiedRemarks;
    private Boolean spotSurveyDone;
    private String spotSurveyDoneRemarks;
    private Boolean whetherVehicleInspected;

    private BigDecimal initialLossAmount;

    private String mobileNoOfClaimant;
    private String emailIdOfClaimant;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime expectedDateOfCompletionOfRepair;
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime submissionDateOfFinalDocument;

    private String surveyorObservation;
    private String natureOfAccident;
    private String particularsOfLoss;
    private List<OrientalClaimAssessmentExcessRequest> claimAssessmentExcessRequests;
    private List<OridentalSurveyorChargesRequest> claimAssessmentSurveyorChargesRequest;

    private String billingState;
    private String billingStateName;
    private String billingStateCode;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate expiryDate;

    private String surveyorGstNumber;
    private String surveyorGstInvoiceNo;
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime surveyorGstInvoiceDate;

    private String finalRecommendation;
    private Boolean surveyorDeclaration;

    private BigDecimal salvageAmount;

    private String oiclGstNo;

    private List<OrientalDocumentRequest> documentList;
    
    private List<OrientalInvoiceRequest> invoiceRequests;

}



//@Data
//class InvoiceRequest {
//    private String gstType;
//    private String invoiceNumber;
//    private LocalDate invoiceDate;
//    private BigDecimal invoiceAmount;
//    private BigDecimal invoiceGstAmount;
//    private List<LineItemRequest> lineItemRequests;
//}



//@Data
//class ClaimAssessmentExcessRequest {
//    private String excessName;
//    private BigDecimal excessAmount;
//}




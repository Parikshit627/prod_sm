
package com.misc.model;

import jakarta.persistence.Column;
import lombok.Data;

@Data
public class InspectionValuationModel {

    private ReportHeader reportHeader;
    private BankDetails bankDetails;
    private VehicleDetails vehicleDetails;
    private GeneralDetails generalDetails;
    private InsuranceDetails insuranceDetails;
    private AccidentInspection accidentInspection;
    private Notes notes;
    private ValuationDetails valuationDetails;
    private ClosingDetails closingDetails;
    private MetaData metaData;

    @Data
    public static class ReportHeader {
    	 
    	    private String referenceNo;
    	    private String reportDate;
    	    private String reportTitle;
    }

    @Data
    public static class BankDetails {
    	 
    	    private String toName;
    	    private String toAddress;
    	    private String subject;
    	    private String inspectedAt;
    	    private String dateOfInspection;
    	    private String asPerComment;
    }

    @Data
    public static class VehicleDetails {
    	    private String registrationNumber;

    	    private String dateOfRegistration;

    	    private String ownerName;

    	    private String ownerAddress;

    	    private String makeVariant;

    	    private String hpa;
    	    
    	    private String verificationRemark;
    	  
    	    private String status;

    	    private String fitnessValidUpto;

    	    private String endorsement;
    	  
    	    private String verificationComment;
    }


    @Data
    public static class GeneralDetails {
   
        private String model;

        private String gdColor;

        private String gdVariant;

        private String gdVehicleUse;

        private String gdChassisNumber;

        private String gdSeatingCapacity;

        private String gdMotorNumber;

        private String gdUnladenWeight;

        private String gdEngineCapacity;

        private String gdLadenWeight;

        private String gdFuelType;

        private String gdOdometer;

        private String gdRemarks;

    }

    @Data
    public static class InsuranceDetails {
    	
        private String insuranceCompany;
        private String idv;
        private String policyNumber;
        private String ncb;
        private String policyType;
        private String claimMade;
        private String policyStartDate;
        private String premium;
        private String policyEndDate;
        private String addOnCover;
        private String insuranceRemarks;
    }

    @Data
    public static class AccidentInspection {
    	 
    	    private String bodyShell;
    	    private String cabinBody;
    	    private String mechanicalCondition; 
    	    private String electricalCondition;
    	    private String miscellaneous;
    	    private String accidentRemarks;
    }

    @Data
    public static class Notes {
    	  private String note;
    }

    @Data
    public static class ValuationDetails {
    	
        private String accidentComment;
        private String idvComment;
        private String recommendation;
        private String valuationAmountFigure;
        private String valuationAmountWords;

    }

    @Data
    public static class ClosingDetails {
        private String surveyorName;

        private String firmName;
        private String firmType;
        private String enclosures;
    }

    @Data
    public static class MetaData {
        private String companyGenId;
        private Long inspectionGenId;
        private String referenceNo;
    }
}
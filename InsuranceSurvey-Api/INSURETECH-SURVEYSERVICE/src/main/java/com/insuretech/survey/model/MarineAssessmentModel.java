package com.insuretech.survey.model;


import lombok.Data;

@Data
public class MarineAssessmentModel {

	    // ================= Left Side =================
	    private Double cost;
	    private Double insurance;
	    private Double freight;
	    private Double cif;
	    private Double valueT;

	    private String currency;
	    private Double currencyValue;
	    private Double valueInInr;
	    
	    private String valuationBasis;            
	    private Double valuationPercent;
	    private Double excessPercent;
	    private Double excessAmount;
	    private Double minimumExcess;
	    

	    // ================= Right Side =================
	    private Double grossLoss;

	    private String lossValuationBasis;
	    private Double lossValuationValue;

	    private String salvageMethod;
	    private Double salvageValue;

	    private String chargesMethod;
	    private Double charges;

	    private String excessBasis;
	    private Double excessDeduction;

	    private String otherDeductible;
	    private Double otherDeductibleValue;

	    private Double netAssessment;
	    
	    private MetaDataModel metaData;
	    
}

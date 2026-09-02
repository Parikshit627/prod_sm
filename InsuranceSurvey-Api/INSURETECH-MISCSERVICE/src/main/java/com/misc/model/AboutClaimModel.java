package com.misc.model;

import lombok.Data;

@Data
public class AboutClaimModel {
    private ReportHeader reportHeader;
    private PolicyInformation policyInformation;
    private InsuranceDetails insuranceDetails;
    private AdditionalInformation additionalInformation;
    private LossAndSurveyDetails lossAndSurveyDetails;
    private Notes notes;
    private MetaData metaData;

    @Data 
    public static class ReportHeader { 
    	private String reportTitle;
    	private String reportNumber;
    	private String reportDate; 
    	}
    @Data 
    public static class PolicyInformation {
    	private String policyNo;
    	private String claimNo;
    	private String period; 
    	private String sumInsured; 
    	private String endorsement; 
    	private String relevantSumInsured; 
    ////abhijeet chnges
		private String proposalAssetSrNo;
    	}
    @Data 
    public static class InsuranceDetails { 
    	private String deputingOffice; 
    	private String deputingOfficeAddress; 
    	private String underwritingOffice; 
    	private String policyHolder; 
    	private String policyHolderAddress; 
    	private String policyType; 
    	private String finance; 
    	private String subjectMatter; 
    	private String claimant; 
    	}
    @Data 
    public static class AdditionalInformation { 
    	private String additionalBox1; }
    @Data 
    public static class LossAndSurveyDetails { 
    	private String lossRevealedDate; 
    	private String actualTimeLoss;
    	private String placeLoss; 
    	private String personLoss; 
    	private String intimationReceived; 
    	private String surveyConducted; 
    	private String representativeSurvey; 
    	private String locationLoss; 
    	private String natureLoss; 
    ////abhijeet chnges
    	 private String deputation;
    	 private String locationSurvey;
    	     
    	}
    @Data 
    public static class Notes { 
    	private String notesBox1; 
    	}
    @Data 
    public static class MetaData { 
    	private String companyGenId; 
    	private Long cattleIntimationGenId; 
    	}
}

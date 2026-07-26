package com.insuretech.survey.model;
import lombok.Data;

@Data
public class CattleConclusionRequestModel {
	private ConclusionData data;
    private ConclusionMetadata metaData;

    @Data
    public static class  ConclusionData{
        private String observationsAndNotes;
        private String proximateCauseOfLoss;
        private String concludingRemarks;
        private Disclaimers disclaimers;
        private SignatureSection signatureSection;
        private AccountDetails accountDetails;
    }
    @Data
    public static class Disclaimers{
    	private String boldDisclaimer;
    	private String disclosureText;
    	private String thankYouText;
    }
    @Data
    public static class SignatureSection {
    	private String signatureName;
    	private String signatureSla;
    	private String signatureCompany;
    	private String enclosures;

    }
    @Data
    public static class AccountDetails{
    	private String legalName;
    	private String bankName;
    	private String aadhaar;
    	private String accountNumber;
    	private String pan;
    	private String ifsc;
   }
    
    @Data
    public static class  ConclusionMetadata{
    	private Long cattleIntimationGenId;
        private String createdBy;
    }
}
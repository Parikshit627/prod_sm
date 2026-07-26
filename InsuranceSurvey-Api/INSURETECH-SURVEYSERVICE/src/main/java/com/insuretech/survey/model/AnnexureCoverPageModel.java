package com.insuretech.survey.model;

import java.util.List;

import lombok.Data;

@Data
public class AnnexureCoverPageModel {
    private String reportId;
    private CoverPageData coverPageData;
    private Metadata metaData;
   

    @Data
    public static class CoverPageData {
        private Header header;
        private ClaimDetails claimDetails;
        private InsuredInformation insuredInformation;
        private PersonalDetails personalDetails;
        private BankDetails bankDetails;
        private ReportDetails reportDetails;
        private TaskCompanyInfo taskCompanyInfo;
        private Copyright copyright;
        private Theme theme;
    }

    @Data 
    public static class Header {
    	private String considerationText, companyName, companyAddress, brokerName; }
    @Data 
    public static class ClaimDetails 
    { private String claimNumber, policyNumber, periodFrom, periodTo, dateOfLoss, timeOfLoss, assetDetail; }
    @Data 
    public static class InsuredInformation 
    { private String name, address, email, contact; }
    @Data 
    public static class PersonalDetails 
    { private String legalName, aadhar, pan; }
    @Data 
    public static class BankDetails 
    { private String bankName, accountNumber, ifsc; }
    @Data 
    public static class ReportDetails 
    { private String title, year; }
    @Data 
    public static class Copyright 
    { private String year, owner; }
    @Data 
    public static class Theme 
    { private String currentTheme, selectedPattern; 
      private boolean printFriendlyMode; }

    @Data
    public static class TaskCompanyInfo {
        private String companyName;
        private String type;
        private String irdaRegistration;
        private String irdaValidTill;
        private String officeAddress;
        private List<String> mobileNumbers; 
    }
    
    @Data
    public static class Metadata {
    	private String formVersion;
        private String companyGenId;
        private Long cattleIntimationGenId;
        
    }
}

package com.insuretech.survey.model;


import java.util.Map;
import lombok.Data;

@Data
public class MarinePolicyApiRequestModel {

    private PolicyData data;
    private PolicyMetadata metadata;

    @Data
    public static class PolicyData {
        private HeaderSection headerSection;
        private InsuranceParticulars insurancePolicyParticulars;
        private Map<String, String> insurancePolicyParticularsCheckboxes;
        private SubjectMatter subjectMatterDetails;
        private Map<String, String> subjectMatterCheckboxes;
        private CoverageClauses coverageAndClauses;
        private Map<String, String> coverageCheckboxes;
        private LocationProperty locationOfProperty;
        private String policyCheckedStatement;
        private String securityArrangementStatement;
    }

    @Data
    public static class HeaderSection {
        private String policyNumber;
        private String activeStatus;
        private String closeProximity;
        private String vb64;
    }

    @Data
    public static class InsuranceParticulars {
        private String marinePolicyType;
        private String policyNumber;
        private String policyPeriodFrom;
        private String totalSumInsured;
        private String limitPerTransit;
        private String limitPerLocation;
        private String relevantSi;
    }

    @Data
    public static class SubjectMatter {
        private String declarationDocDetails;
        private String natureOfGoods;
        private String valueOfGoods;
        private String declarationValueOfGoods;
        private String identificationMark;
        private String declarationIdentificationMark;
        private String marineOtherDetails;
        private String declarationOtherDetails;
    }

    @Data
    public static class CoverageClauses {
        private String inlandTransitClauses;
        private String internationalClauses;
        private String warrantiesAddOns;
        private String marineExcessClause;
    }

    @Data
    public static class LocationProperty {
        private String latitude;
        private String longitude;
        private String propertyAddress;
        private String northDescription;
        private String westDescription;
        private String eastDescription;
        private String southDescription;
        private String mapImageBase64;
    }

    @Data
    public static class PolicyMetadata {
        private String formVersion;
        private String companyGenId;
        private Integer totalCheckboxes;
        private Long cattleIntimationGenId;
        private String referenceNo;
    }
}
package com.insuretech.survey.model;

import java.util.Map;
import lombok.Data;

@Data
public class PolicyApiRequestModel {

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
        private String insurerName;
        private String insurerAddress;
        private String insuredNamePolicy;
        private String insuredAddressPolicy;
        private String typeOfPolicy;
        private String locationInPolicy;
        private String typeOfPolicyG;
        private String anyOtherPolicy;
    }

    @Data
    public static class SubjectMatter {
        private String assetInProposal;
        private String identification;
        private String additionalDescription;
        private String totalSumInsured;
        private String relevantSiAsset;
        private String underInsurance;
    }

    @Data
    public static class CoverageClauses {
        private String policyCoverage;
        private String expressClause;
        private String excessClause;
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
    }

    @Data
    public static class PolicyMetadata {
        private String formVersion;
        private String companyGenId;
        private Integer totalCheckboxes;
        private Long cattleIntimationGenId;

    }
}
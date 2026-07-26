package com.insuretech.survey.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.sql.Timestamp;

@Data
@Entity
@Table(name = "cattle_about_policy", schema = "cattledb")
@NamedQuery(name = "AboutPolicy.findAll", query = "SELECT a FROM AboutPolicy a")
public class AboutPolicy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "about_policy_gen_id")
    private Long aboutPolicyGenId;

    @Column(name = "cattle_intimation_gen_id")
    private Long cattleIntimationGenId;
    
    // --- Header Section ---
    @Column(name = "policy_number", length = 100)
    private String policyNumber;

    @Column(name = "active_status", length = 20)
    private String activeStatus;

    @Column(name = "close_proximity", length = 20)
    private String closeProximity;

    @Column(name = "vb64", length = 50)
    private String vb64;

    // --- Insurance Particulars ---
    @Column(name = "insurer_name", length = 255)
    private String insurerName;

    @Column(name = "insurer_address", columnDefinition = "TEXT")
    private String insurerAddress;

    @Column(name = "insured_name_policy", length = 255)
    private String insuredNamePolicy;

    @Column(name = "insured_address_policy", columnDefinition = "TEXT")
    private String insuredAddressPolicy;

    @Column(name = "type_of_policy", length = 150)
    private String typeOfPolicy;

    @Column(name = "location_in_policy", length = 255)
    private String locationInPolicy;

    @Column(name = "type_of_policy_g", length = 150)
    private String typeOfPolicyG;

    @Column(name = "any_other_policy", length = 255)
    private String anyOtherPolicy;

    // --- Insurance Particulars Checkboxes ---
    @Column(name = "check_insurer_name")
    private Boolean checkInsurerName;

    @Column(name = "check_insurer_address")
    private Boolean checkInsurerAddress;

    @Column(name = "check_insured_name")
    private Boolean checkInsuredName;

    @Column(name = "check_insured_address")
    private Boolean checkInsuredAddress;

    @Column(name = "check_type_of_policy")
    private Boolean checkTypeOfPolicy;

    @Column(name = "check_location_in_policy")
    private Boolean checkLocationInPolicy;

    @Column(name = "check_type_of_policy_g")
    private Boolean checkTypeOfPolicyG;

    @Column(name = "check_any_other_policy")
    private Boolean checkAnyOtherPolicy;

    // --- Subject Matter Details ---
    @Column(name = "asset_in_proposal", length = 150)
    private String assetInProposal;

    @Column(name = "identification", length = 255)
    private String identification;

    @Column(name = "additional_description", columnDefinition = "TEXT")
    private String additionalDescription;

    @Column(name = "total_sum_insured", length = 100)
    private String totalSumInsured;

    @Column(name = "relevant_si_asset", length = 100)
    private String relevantSiAsset;

    @Column(name = "under_insurance", length = 255)
    private String underInsurance;

    // --- Subject Matter Checkboxes ---
    @Column(name = "check_asset_in_proposal")
    private Boolean checkAssetInProposal;

    @Column(name = "check_identification")
    private Boolean checkIdentification;

    @Column(name = "check_additional_description")
    private Boolean checkAdditionalDescription;

    @Column(name = "check_total_sum_insured")
    private Boolean checkTotalSumInsured;

    @Column(name = "check_relevant_si_asset")
    private Boolean checkRelevantSiAsset;

    @Column(name = "check_under_insurance")
    private Boolean checkUnderInsurance;

    // --- Coverage & Clauses ---
    @Column(name = "policy_coverage", length = 150)
    private String policyCoverage;

    @Column(name = "express_clause", columnDefinition = "TEXT")
    private String expressClause;

    @Column(name = "excess_clause", columnDefinition = "TEXT")
    private String excessClause;

    // --- Coverage Checkboxes ---
    @Column(name = "check_policy_coverage")
    private Boolean checkPolicyCoverage;

    @Column(name = "check_express_clause")
    private Boolean checkExpressClause;

    @Column(name = "check_excess_clause")
    private Boolean checkExcessClause;

    // --- Location ---
    @Column(name = "latitude", length = 50)
    private String latitude;

    @Column(name = "longitude", length = 50)
    private String longitude;

    @Column(name = "property_address", columnDefinition = "TEXT")
    private String propertyAddress;

    @Column(name = "north_description", columnDefinition = "TEXT")
    private String northDescription;

    @Column(name = "west_description", columnDefinition = "TEXT")
    private String westDescription;

    @Column(name = "east_description", columnDefinition = "TEXT")
    private String eastDescription;

    @Column(name = "south_description", columnDefinition = "TEXT")
    private String southDescription;

    // --- Metadata & Audit ---
    @Column(name = "form_version", length = 20)
    private String formVersion;

    @Column(name = "company_gen_id", length = 150)
    private String companyGenId;

    @Column(name = "total_checkboxes")
    private Integer totalCheckboxes;

    @Column(name = "created_dtm", updatable = false)
    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;
}
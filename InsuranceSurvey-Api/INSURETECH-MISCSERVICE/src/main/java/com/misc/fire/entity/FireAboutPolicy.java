package com.misc.fire.entity;

import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "fire_about_policy", schema = "cattledb")
public class FireAboutPolicy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "fire_about_policy_gen_id")
    private Long fireAboutPolicyGenId;

    @Column(name = "intimation_gen_id", nullable = false, unique = true)
    private Long intimationGenId;

    @Column(name = "company_gen_id", length = 150)
    private String companyGenId;

    @Column(name = "reference_no", length = 100)
    private String referenceNo;

    @Column(name = "policy_number", length = 150)
    private String policyNumber;

    @Column(name = "active_status", length = 30)
    private String activeStatus;

    @Column(name = "close_proximity", length = 30)
    private String closeProximity;

    @Column(length = 30)
    private String vb64;

    @Column(name = "insurer_name", length = 300)
    private String insurerName;

    @Column(name = "insurer_address", length = 1000)
    private String insurerAddress;

    @Column(name = "insured_name", length = 500)
    private String insuredName;

    @Column(name = "insured_address", length = 1000)
    private String insuredAddress;

    @Column(name = "type_of_policy", length = 300)
    private String typeOfPolicy;

    @Column(name = "location_in_policy", length = 1000)
    private String locationInPolicy;

    @Column(name = "other_policy", length = 1000)
    private String otherPolicy;

    @Column(name = "asset_in_proposal", length = 1000)
    private String assetInProposal;

    @Column(length = 500)
    private String identification;

    @Column(name = "additional_description", length = 1000)
    private String additionalDescription;

    @Column(name = "total_sum_insured", length = 100)
    private String totalSumInsured;

    @Column(name = "relevant_sum_insured", length = 100)
    private String relevantSumInsured;

    @Column(name = "under_insurance", length = 1000)
    private String underInsurance;

    @Column(name = "policy_coverage", length = 2000)
    private String policyCoverage;

    @Column(name = "express_clause", length = 2000)
    private String expressClause;

    @Column(name = "excess_clause", length = 2000)
    private String excessClause;

    @Column(name = "property_address", length = 1000)
    private String propertyAddress;

    @Column(length = 50)
    private String latitude;

    @Column(length = 50)
    private String longitude;

    @Column(name = "north_description", length = 500)
    private String northDescription;

    @Column(name = "south_description", length = 500)
    private String southDescription;

    @Column(name = "east_description", length = 500)
    private String eastDescription;

    @Column(name = "west_description", length = 500)
    private String westDescription;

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
    @Column(name = "check_other_policy")
    private Boolean checkOtherPolicy;
    @Column(name = "check_asset_in_proposal")
    private Boolean checkAssetInProposal;
    @Column(name = "check_identification")
    private Boolean checkIdentification;
    @Column(name = "check_additional_description")
    private Boolean checkAdditionalDescription;
    @Column(name = "check_total_sum_insured")
    private Boolean checkTotalSumInsured;
    @Column(name = "check_relevant_sum_insured")
    private Boolean checkRelevantSumInsured;
    @Column(name = "check_under_insurance")
    private Boolean checkUnderInsurance;
    @Column(name = "check_policy_coverage")
    private Boolean checkPolicyCoverage;
    @Column(name = "check_express_clause")
    private Boolean checkExpressClause;
    @Column(name = "check_excess_clause")
    private Boolean checkExcessClause;

    @Column(name = "created_at")
    private Timestamp createdAt;

    @Column(name = "updated_at")
    private Timestamp updatedAt;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;
}


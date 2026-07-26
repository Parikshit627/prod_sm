package com.insuretech.survey.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.sql.Timestamp;

@Data
@Entity
@Table(name = "marine_about_policy", schema = "cattledb") 
public class MarineAboutPolicy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "marine_policy_gen_id")
    private Long marinePolicyGenId;

    @Column(name = "cattle_intimation_gen_id")
    private Long cattleIntimationGenId;
    
    @Column(name = "reference_no", length = 100)
    private String referenceNo;
    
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
    @Column(name = "marine_policy_type", length = 150)
    private String marinePolicyType;

    @Column(name = "policy_period_from", length = 50)
    private String policyPeriodFrom;

    @Column(name = "total_sum_insured", length = 100)
    private String totalSumInsured;

    @Column(name = "limit_per_transit", length = 100)
    private String limitPerTransit;

    @Column(name = "limit_per_location", length = 100)
    private String limitPerLocation;
    
    @Column(name="relevant_si",length=200)
    private String relevantSi;

    // --- Insurance Particulars Checkboxes ---
    @Column(name = "check_policy_type")
    private Boolean checkPolicyType;

    @Column(name = "check_policy_period")
    private Boolean checkPolicyPeriod;

    @Column(name = "check_total_sum_insured")
    private Boolean checkTotalSumInsured;

    @Column(name = "check_limit_per_transit")
    private Boolean checkLimitPerTransit;

    @Column(name = "check_limit_per_location")
    private Boolean checkLimitPerLocation;

    // --- Declaration / Subject Matter Details ---
    @Column(name = "declaration_doc_details", columnDefinition = "TEXT")
    private String declarationDocDetails;

    @Column(name = "nature_of_goods", length = 255)
    private String natureOfGoods;

    @Column(name = "value_of_goods", length = 100)
    private String valueOfGoods;

    @Column(name = "identification_mark", length = 255)
    private String identificationMark;

    @Column(name = "marine_other_details", columnDefinition = "TEXT")
    private String marineOtherDetails;
    
    @Column(name = "declaration_value_of_goods", columnDefinition = "TEXT")
    private String declarationValueOfGoods;

    @Column(name = "declaration_identification_mark", columnDefinition = "TEXT")
    private String declarationIdentificationMark;

    @Column(name = "declaration_other_details", columnDefinition = "TEXT")
    private String declarationOtherDetails;

    // --- Declaration Checkboxes ---
    @Column(name = "check_declaration_doc")
    private Boolean checkDeclarationDoc;

    @Column(name = "check_nature_of_goods")
    private Boolean checkNatureOfGoods;

    @Column(name = "check_value_of_goods")
    private Boolean checkValueOfGoods;

    @Column(name = "check_identification_mark")
    private Boolean checkIdentificationMark;

    @Column(name = "check_other_details")
    private Boolean checkOtherDetails;

    // --- Coverage & Clauses ---
    @Column(name = "inland_transit_clauses", columnDefinition = "TEXT")
    private String inlandTransitClauses;

    @Column(name = "international_clauses", columnDefinition = "TEXT")
    private String internationalClauses;

    @Column(name = "warranties_add_ons", columnDefinition = "TEXT")
    private String warrantiesAddOns;

    @Column(name = "marine_excess_clause", columnDefinition = "TEXT")
    private String marineExcessClause;

    // --- Coverage Checkboxes ---
    @Column(name = "check_inland_clauses")
    private Boolean checkInlandClauses;

    @Column(name = "check_international_clauses")
    private Boolean checkInternationalClauses;

    @Column(name = "check_warranties_addons")
    private Boolean checkWarrantiesAddons;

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

    @Column(name = "map_image_base64", columnDefinition = "TEXT") 
    private String mapImageBase64;
    
    //   (Audit/Metadata columns)
    @Column(name = "policy_checked_statement", columnDefinition = "TEXT")
    private String policyCheckedStatement;

    @Column(name = "security_arrangement_statement", columnDefinition = "TEXT")
    private String securityArrangementStatement;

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
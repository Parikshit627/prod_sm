package com.insuretech.survey.entity;

import java.sql.Timestamp;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "user_pricing_master", schema = "insuredb")
@NamedQuery(name = "UserPricingMaster.findAll", query = "SELECT a FROM UserPricingMaster a")
public class UserPricingMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_pricing_master_gen_id")
    private Long userPricingMasterGenId;

    @Column(name = "feature")
    private String feature;

    @Column(name = "feature_code",unique=true )
    private String featureCode;

    @Column(name = "module_type")
    private String moduleType;

    @Column(name = "token",nullable = false)
    private Integer token;

    @Column(name = "per_token_cost")
    private String perTokenCost;

    @Column(name = "company_gen_id", nullable = false)
    private String companyGenId;

    @Column(name = "created_dtm")
    private Timestamp createdDtm;

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;

    @Column(name = "created_by")
    private String createdBY;

    @Column(name = "updated_by")
    private String updatedBy;
}
package com.insuretech.auth.entity;

import java.math.BigDecimal;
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
@Table(name = "user_insurence_company_details", schema = "insuredb")
public class UserInsurenceCompanyDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userInsurenceCompanyDetailGenId;

    @Column(name = "company_gen_id")
    private String companyGenId;

    @Column(name = "company_abb")
    private String companyAbb;

    @Column(name = "company_name")
    private String companyName;

    @Column(name = "user_company_code")
    private String userCompanyCode;

    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

    private Timestamp updatedDtm;

    private String createdBy;

    private String updatedBy;
}
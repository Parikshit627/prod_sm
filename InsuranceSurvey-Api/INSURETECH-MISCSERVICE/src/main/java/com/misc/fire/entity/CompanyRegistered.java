package com.misc.fire.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

/**
 * Read-only projection of insuredb.company_registered used for the dynamic
 * report letterhead.
 */
@Data
@Entity
@Table(name = "company_registered", schema = "insuredb")
public class CompanyRegistered {

    @Id
    @Column(name = "registered_id")
    private Long registeredId;

    @Column(name = "company_gen_id")
    private String companyGenId;

    @Column(name = "full_name")
    private String fullName;

    @Column(name = "license_number")
    private String licenseNumber;

    @Column(name = "license_validity")
    private java.sql.Date licenseValidity;

    @Column(name = "location")
    private String location;

    @Column(name = "land_mark")
    private String landMark;

    @Column(name = "district")
    private String district;

    @Column(name = "state")
    private String state;

    @Column(name = "pin_code")
    private Long pinCode;

    @Column(name = "phone_no")
    private Long phoneNo;

    @Column(name = "email_id")
    private String emailId;

    @Column(name = "logo_name")
    private String logoName;

    @Column(name = "logouuid")
    private String logoUuid;

    @Column(name = "logo_flag")
    private Boolean logoFlag;
}



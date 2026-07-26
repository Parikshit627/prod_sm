package com.insuretech.survey.entity;


import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "license_type_master", schema = "insuredb")
@NamedQuery(name = "LicenceTypeMaster.findAll", query = "SELECT a FROM LicenceTypeMaster a")
public class LicenceTypeMaster {

	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "gen_id")
    private long genId;

    @Column(name = "license_type_code")
    private String licenseTypeCode;

    @Column(name = "license_type")
    private String licenseType;
	@Column(name = "created_by")
    private String createdBy; 
    @Column(name = "created_dtm")
    private Timestamp createdDtm;
    @Column(name = "updated_by")
    private String updatedBy;
    @Column(name = "updated_dtm")
	private Timestamp updatedDtm;
    
    @Column(name = "is_active")
    private String isActive;
}

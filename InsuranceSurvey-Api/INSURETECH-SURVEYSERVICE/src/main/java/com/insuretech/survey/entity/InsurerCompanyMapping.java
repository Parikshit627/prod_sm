
package com.insuretech.survey.entity;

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
@Table(name = "insurer_company_mapping", schema = "insuredb")
public class InsurerCompanyMapping {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "insurer_abbreviation")
    private String insurerAbbreviation;

    @Column(name = "company_gen_id")
    private String companyGenId;
    
    @Column(name = "company_name")
    private String companyName;
    
    
    @Column(name = "created_by")
    private String createdBy; 
    @Column(name = "created_dtm")
    private Timestamp createdDtm;
    @Column(name = "updated_by")
    private String updatedBy;
    @Column(name = "updated_dtm")
	private Timestamp updatedDtm;
}

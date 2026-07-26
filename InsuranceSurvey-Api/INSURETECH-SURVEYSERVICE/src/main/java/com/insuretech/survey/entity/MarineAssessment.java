package com.insuretech.survey.entity;

import java.sql.Timestamp;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "marine_assessment", schema = "cattledb")
public class MarineAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "marine_assessment_gen_id")
    private Long marineAssementGenId;
    @Column(name = "cattle_intimation_gen_id")
    private Long cattleIntimationGenId;
    @Column(name = "company_gen_id", length = 150)
    private String companyGenId;
    @Column(name = "reference_no", length = 100)
    private String referenceNo;

    // ================= Left Side =================
    private Double cost;
    private Double insurance;
    private Double freight;
    private Double cif;
    private Double valueT;

    private String currency;
    private Double currencyValue;
    private Double valueInInr;
    
    private String valuationBasis;            
    private Double valuationPercent;
    private Double excessPercent;
    private Double excessAmount;
    private Double minimumExcess;
    

    // ================= Right Side =================
    private Double grossLoss;

    private String lossValuationBasis;
    private Double lossValuationValue;

    private String salvageMethod;
    private Double salvageValue;

    private String chargesMethod;
    private Double charges;

    private String excessBasis;
    private Double excessDeduction;

    private String otherDeductible;
    private Double otherDeductibleValue;

    private Double netAssessment;
    
    
    @Column(name = "form_version", length = 20)
    private String formVersion;

    @Column(name = "created_dtm", updatable = false)
    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;
}
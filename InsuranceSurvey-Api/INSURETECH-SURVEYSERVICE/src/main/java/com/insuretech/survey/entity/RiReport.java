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
@Table(name = "ri_report", schema = "insuredb")
public class RiReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ri_report_gen_id")
    private Long riReportGenId;

    @Column(name = "reference_no")
    private String referenceNo;
    private String reportDate;
    private String licenseNumber;
    private String licenseValidity;
    private String phoneNo;
    private String companyEmail;
    private String otherRefNo;

    private String insurer;
    private String deputingAddress;
    private String insuredName;
    private String policyNo;
    private String claimNo;
    private String asset;

    private String chassisNo;
    private String motorNo;
    private String makeVariant;
    private String model;

    private String dateOfLoss;
    private String address;
    private String workshop;
    private String dateOfIntimation;
    private String permitValidity;

    private String surveyorName;
    private String surveyorContact;

    @Column(name = "signature_image", columnDefinition = "TEXT")
    private String signatureImage;

    @Column(name = "jasper_html", columnDefinition = "TEXT")
    private String jasperHtml;

    @Column(name = "created_dtm", updatable = false)
    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;
}
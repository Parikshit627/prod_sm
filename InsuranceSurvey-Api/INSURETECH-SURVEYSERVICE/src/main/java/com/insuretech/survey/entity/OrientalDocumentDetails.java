package com.insuretech.survey.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.sql.Timestamp;

@Entity
@Table(name = "oriental_document_details", schema = "insuredb")
@Data
public class OrientalDocumentDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long insuranceClaimId;
    private String claimNumber;

    private String documentType;      
    private String documentTypeDesc;

    @Column(columnDefinition = "TEXT")
    private String objectKey;
    @Column(columnDefinition = "TEXT")
    private String s3Url;             

    private String documentName;
    private String documentExtension;


    private String status;            

    private String createdBy;
    private Timestamp createdDtm;

    private String updatedBy;
    private Timestamp updatedDtm;
}
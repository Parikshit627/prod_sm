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
@Table(name="marine_communication", schema="cattledb")
public class MarineCommunication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long communicationGenId;

    @Column(name = "cattle_intimation_gen_id")
    private Long cattleIntimationGenId;

    @Column(name = "report_id")
    private String reportId;

    @Column(name = "report_type")
    private String reportType;

    @Column(name = "page_section")
    private String pageSection;

    @Column(name = "preservation_content", columnDefinition = "TEXT")
    private String preservationContent;

    @Column(name = "preservation_remark", columnDefinition = "TEXT")
    private String preservationRemark;

    @Column(name = "segregation_content", columnDefinition = "TEXT")
    private String segregationContent;

    @Column(name = "segregation_steps", columnDefinition = "TEXT")
    private String segregationSteps;

    @Column(name = "proximate_cause", columnDefinition = "TEXT")
    private String proximateCause;

    @Column(name = "lor_remark", columnDefinition = "TEXT")
    private String lorRemark;

    @Column(name = "communication_insurer", columnDefinition = "TEXT")
    private String communicationInsurer;

    @Column(name = "form_version")
    private String formVersion;

    @Column(name = "company_gen_id")
    private String companyGenId;

    @Column(name = "created_dtm", updatable = false)
    private Timestamp createdDtm =
        new Timestamp(System.currentTimeMillis());

    private Timestamp updatedDtm;
}
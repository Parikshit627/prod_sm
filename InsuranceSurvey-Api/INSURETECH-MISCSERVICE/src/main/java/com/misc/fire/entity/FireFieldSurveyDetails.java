package com.misc.fire.entity;

import java.sql.Timestamp;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.fasterxml.jackson.databind.JsonNode;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

/**
 * Conditional machinery / asset loss supplement. The SFSP questionnaire lives
 * in cattledb.fire_case_answer; this table stores the free-form detailed
 * supplement as a single JSON document so the grouped sections can evolve
 * without schema churn.
 */
@Data
@Entity
@Table(name = "fire_field_survey_details", schema = "cattledb")
public class FireFieldSurveyDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long fireFieldSurveyGenId;

    private Long intimationGenId;

    private String referenceNo;

    private String companyGenId;

    private Integer currentStatus;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "payload", columnDefinition = "jsonb")
    private JsonNode payload;

    private Boolean applicable;

    private String createdBy;
    private String updatedBy;
    private Timestamp createdDtm;
    private Timestamp updatedDtm;
}





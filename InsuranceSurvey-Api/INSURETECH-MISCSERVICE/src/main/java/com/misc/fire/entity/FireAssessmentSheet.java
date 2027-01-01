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

@Data
@Entity
@Table(name = "fire_assessment_sheet", schema = "cattledb")
public class FireAssessmentSheet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long fireAssessmentSheetGenId;

    private String referenceNo;

    private Long intimationGenId;

    private String tabName;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private JsonNode tabData;

    private String companyGenId;

    private Timestamp createdAt;
    private Timestamp updatedAt;

    private String createdBy;
    private String updatedBy;
}




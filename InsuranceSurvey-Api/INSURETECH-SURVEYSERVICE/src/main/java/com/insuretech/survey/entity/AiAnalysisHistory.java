package com.insuretech.survey.entity;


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
@Table(name = "ai_analysis_history", schema = "insuredb")
public class AiAnalysisHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "analysis_id")
    private Long analysisId;

    @Column(name = "company_gen_id", length = 50)
    private String companyGenId;

    @Column(name = "insurance_gen_id")
    private Long insuranceGenId;

    @Column(name = "reference_no", length = 100)
    private String referenceNo;

    @Column(name = "vehicle_no", length = 50)
    private String vehicleNo;

    @Column(name = "ai_type", length = 50)
    private String aiType;

    @Column(name = "workflow_name", length = 100)
    private String workflowName;

    @Column(name = "request_session_id", length = 100)
    private String requestSessionId;

    @Column(name = "source_filename", columnDefinition = "TEXT")
    private String sourceFilename;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "request_payload", columnDefinition = "jsonb")
    private JsonNode requestPayload;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "response_json", columnDefinition = "jsonb")
    private JsonNode responseJson;

    @Column(name = "model_name", length = 100)
    private String modelName;

    @Column(name = "model_version", length = 50)
    private String modelVersion;

    @Column(name = "status", length = 50)
    private String status;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    @Column(name = "processing_time_ms")
    private Long processingTimeMs;

    @Column(name = "created_by", length = 50)
    private String createdBy;

    @Column(name = "created_at")
    private Timestamp createdAt = new Timestamp(System.currentTimeMillis());
}
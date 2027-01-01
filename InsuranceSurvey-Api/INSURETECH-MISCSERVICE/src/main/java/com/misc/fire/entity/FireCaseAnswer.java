package com.misc.fire.entity;

import java.math.BigDecimal;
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
import jakarta.persistence.UniqueConstraint;
import lombok.Data;

@Data
@Entity
@Table(name = "fire_case_answer", schema = "cattledb",
        uniqueConstraints = @UniqueConstraint(columnNames = {"case_id", "field_id"}))
public class FireCaseAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "case_id", nullable = false)
    private Long caseId;

    @Column(name = "field_id", nullable = false, length = 50)
    private String fieldId;

    @Column(name = "value_text", columnDefinition = "TEXT")
    private String valueText;

    @Column(name = "value_numeric", precision = 18, scale = 2)
    private BigDecimal valueNumeric;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "value_json", columnDefinition = "jsonb")
    private JsonNode valueJson;

    @Column(name = "section_key", length = 50)
    private String sectionKey;

    @Column(name = "field_label", length = 500)
    private String fieldLabel;

    @Column(name = "answered_via", length = 30)
    private String answeredVia;

    @Column(name = "answered_by", length = 100)
    private String answeredBy;

    @Column(name = "answered_at")
    private Timestamp answeredAt;

    @Column(name = "updated_at")
    private Timestamp updatedAt;
}



package com.insuretech.survey.entity;

import java.sql.Timestamp;

import org.hibernate.annotations.JdbcTypeCode;

import com.fasterxml.jackson.databind.JsonNode;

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
@Table(name = "marine_assessment_sheet", schema = "cattledb")
@NamedQuery(name = "MarineAssessmentSheet.findAll", query = "SELECT a FROM MarineAssessmentSheet a")
public class MarineAssessmentSheet {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long marineAssessmentSheetGenId;

	private String referenceNo;

	private Long cattleIntimationGenId;

	private String tabName;

	@JdbcTypeCode(org.hibernate.type.SqlTypes.JSON)
	@Column(columnDefinition = "jsonb")
	private JsonNode tabData;

	private String companyGenId;

	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());
	private Timestamp updatedDtm;

	private String createdBy;
	private String updatedBy;
}

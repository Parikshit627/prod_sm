package com.insuretech.survey.entity;

import java.math.BigDecimal;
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
@Table(name = "cattle_assessment", schema = "cattledb")
@NamedQuery(name = "CattleAssessment.findAll", query = "SELECT a FROM CattleAssessment a")
public class CattleAssessment {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long cattleAssessmentGenId;

	@Column(name = "cattle_intimation_gen_id")
	private Long cattleIntimationGenId;

	@Column(name = "date", length = 50)
	private String date;
	
	@Column(name = "number", length = 50)
	private String number;
	
	@Column(name = "value", length = 50)
	private String value;
	
	@Column(name = "doctor_name", length = 200)
	private String doctorName;
	
	@Column(name = "disease_start_date", length = 100)
	private String diseaseStartDate;
	
	@Column(name = "treatment_details", columnDefinition = "TEXT")
	private String treatmentDetails;
	@Column(name = "postmortem_by", length = 200)
	private String postmortemBy;
	@Column(name = "death_date_time", length = 50)
	private String deathDateTime;
	@Column(name = "postmortem_date_time", length = 50)
	private String postmortemDateTime;
	@Column(name = "tag_no", length = 60)
	private String tagNo;
	@Column(name = "tag_intact", length = 60)
	private String tagIntact;
	@Column(name = "breed", length = 50)
	private String breed;
	@Column(name = "milk_status", length = 50)
	private String milkStatus;
	@Column(name = "age", length = 50)
	private String age;
	@Column(name = "colour", length = 50)
	private String colour;
	@Column(name = "horns", length = 50)
	private String horns;
	@Column(name = "calving", length = 50)
	private String calving;
	@Column(name = "marks", length = 50)
	private String marks;
	@Column(name = "pregnancy", length = 50)
	private String pregnancy;
	@Column(name = "condition", length = 100)
	private String condition;
	@Column(name = "others", length = 50)
	private String others;

	@Column(name = "description", columnDefinition = "TEXT")
	private String description;
	@Column(name = "valuation_at_death", length = 50)
	private String valuationAtDeath;
	@Column(name = "market_value", length = 50)
	private String marketValue;

	@Column(name = "value_at_comencement", length = 50)
	private String valueAtCommencement;
	@Column(name = "value_at_comencement_notes", length = 200)
	private String valueAtCommencementNotes;
	@Column(name = "market_value_death", length = 50)
	private String marketValueAtDeath;
	@Column(name = "market_value_notes", length = 200)
	private String marketValueNotes;
	@Column(name = "gross_loss", length = 50)
	private String grossLoss;
	@Column(name = "gross_loss_notes", length = 200)
	private String grossLossNotes;
	@Column(name = "deduction_ptd", length = 50)
	private String deductionPTD;
	@Column(name = "deduction_ptd_notes", length = 200)
	private String deductionPTDNotes;
	@Column(name = "less_excess", length = 50)
	private String lessExcess;
	@Column(name = "less_excess_notes", length = 200)
	private String lessExcessNotes;
	@Column(name = "net_loss", length = 50)
	private String netLoss;
	@Column(name = "net_loss_notes", length = 200)
	private String netLossNotes;

	@Column(name = "assessment_comment", columnDefinition = "TEXT")
	private String assessmentComment;

	@Column(name = "company_gen_id", length = 50)
	private String companyGenId;

	@Column(name = "created_dtm")
	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

	@Column(name = "updated_dtm")
	private Timestamp updatedDtm;

	@Column(name = "created_by", length = 100)
	private String createdBy;

	@Column(name = "updated_by", length = 100)
	private String updatedBy;
}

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
@Table(name = "cattle_parameters_tab", schema = "cattledb")
@NamedQuery(name = "CattleParametersTab.findAll", query = "SELECT a FROM CattleParametersTab a")
public class CattleParametersTab {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long cattleParametersGenId;

	@Column(name = "cattle_intimation_gen_id")
	private Long cattleIntimationGenId;
	
	@Column(name = "parameters_content", columnDefinition = "TEXT")
	private String parametersContent;

	@Column(name = "prevaluation_content", columnDefinition = "TEXT")
	private String preValuationContent;
	
	@Column(name = "created_dtm")
	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

	@Column(name = "updated_dtm")
	private Timestamp updatedDtm;

	@Column(name = "created_by", length = 100)
	private String createdBy;

	@Column(name = "updated_by", length = 100)
	private String updatedBy;
}

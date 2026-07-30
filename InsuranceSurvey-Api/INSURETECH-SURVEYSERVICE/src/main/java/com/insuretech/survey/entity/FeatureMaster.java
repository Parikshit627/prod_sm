package com.insuretech.survey.entity;

import java.sql.Timestamp;
import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "feature_master", schema = "insuredb")
@NamedQuery(name = "FeatureMaster.findAll", query = "SELECT a FROM FeatureMaster a")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class FeatureMaster {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long featureMastersGenId;

	@Column(name = "feature_code", unique = true)
	private String featureCode;

	@Column(name = "feature_name")
	private String featureName;

	@Column(name = "description")
	private String description;

	@Column(name = "is_active", nullable = false)
	private Boolean isActive = true;

	// Audit Fields
	@Column(name = "created_by", length = 255)
	private String createdBy;

	@Column(name = "created_dtm")
	private Timestamp createdDtm= new Timestamp(System.currentTimeMillis());

	@Column(name = "updated_by", length = 255)
	private String updatedBy;

	@Column(name = "updated_dtm")
	private Timestamp updatedDtm;

}

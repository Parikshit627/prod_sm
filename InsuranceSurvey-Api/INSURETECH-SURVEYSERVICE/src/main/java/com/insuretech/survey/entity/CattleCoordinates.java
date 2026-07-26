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
@Table(name = "cattle_coordinates", schema = "cattledb")
@NamedQuery(name = "CattleCoordinates.findAll", query = "SELECT a FROM CattleCoordinates a")
public class CattleCoordinates {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long cattleCoordinatesGenId;

	@Column(name = "cattle_intimation_gen_id")
	private Long cattleIntimationGenId;

	@Column(name = "asset_detail", length = 255)
	private String assetDetail;

	@Column(name = "reference_no", length = 100)
	private String referenceNo;

	@Column(name = "company_gen_id")
	private String companyGenId;

	@Column(name = "latitude", length = 100)
	private String latitude;

	@Column(name = "longitude", length = 100)
	private String longitude;
	
	@Column(name = "address", length = 200)
	private String address;

	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());
	private Timestamp updatedDtm;

	private String createdBy;
	private String updatedBy;

}

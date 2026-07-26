package com.insuretech.survey.entity;

import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@AllArgsConstructor
@Setter
@Getter
@Entity
@Table(name = "external_api_call_details", schema = "insuredb")
@NamedQuery(name = "ExternalApiCallDetails.findAll", query = "SELECT a FROM ExternalApiCallDetails a")
public class ExternalApiCallDetails {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long externalApiCallGenId;
	
	@Column(columnDefinition = "TEXT", nullable = false)
	private String curl;
	
	@Column(columnDefinition = "TEXT")
	private String response;
	
	private String description;
	
	private String callKey;
	
	@Column(columnDefinition = "TEXT")
	private String error;
	
	private String companyGenId;
	
	private Integer httpStatusCode;
	
    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());
	private Timestamp updatedDtm;

	private String createdBy;
	private String updatedBy;
	
}

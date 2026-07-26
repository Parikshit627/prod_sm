package com.insuretech.survey.entity;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.sql.Timestamp;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;

@NoArgsConstructor
@AllArgsConstructor
@Setter
@Getter
@Entity
@Table(name = "oriental_cover_details_details", schema = "insuredb")
@NamedQuery(name = "OrientalCoverDetails.findAll", query = "SELECT a FROM OrientalCoverDetails a")
@JsonIgnoreProperties(ignoreUnknown = true)
public class OrientalCoverDetails {
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long orientalCoverDetailsGenId;
	
	private Long orientalPolicyDetailsGenId;

    private String purchaseCode;
    private String purchaseDesc;
    private String purchaseRate;
    private String purchaseSiFc;
    private String purchasePremiumLC1;
    
    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

	private Timestamp updatedDtm;

	private String createdBy;
	private String updatedBy;

}
package com.insuretech.survey.model;

import java.sql.Timestamp;

import lombok.Data;

@Data
public class MetaDataModel {
	
	private Long cattleIntimationGenId;
	
	private String referenceNo;
	
	private String source;
	
	private String formVersion;
	
	private String companyGenId;
	
	private String createdBy;
	
	private String updatedBy;
	
	 private String regCode;
	 
	 private Timestamp createdDtm;   // ← add
	 private Timestamp updatedDtm;   // ← add
	

}

package com.misc.model;

import java.sql.Timestamp;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InspectionCommentsModel {

	private Long inspectionCommentsGenId;

	private String comments;
	
	private String createdByName;
	
	private String createdBy;
	
	private Timestamp createdDtm;

}

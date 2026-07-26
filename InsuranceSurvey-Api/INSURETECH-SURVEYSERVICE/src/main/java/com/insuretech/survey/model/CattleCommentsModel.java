package com.insuretech.survey.model;

import java.sql.Timestamp;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CattleCommentsModel {

	private Long cattleCommentsGenId;

	private String comments;
	
	private String createdByName;
	
	private String createdBy;
	
	private Timestamp createdDtm;

}

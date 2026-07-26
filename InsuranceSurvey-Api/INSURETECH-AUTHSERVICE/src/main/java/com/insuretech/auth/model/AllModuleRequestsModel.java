package com.insuretech.auth.model;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;

import lombok.Data;

@Data
public class AllModuleRequestsModel {

	private String companyGenId;
	private List<Long> branchIdList;
	private List<Long> officerRegIdList;
	private List<Long> surveyorRegIdList;
	private List<String> createdByList;
	private Timestamp fromDate;
	private Timestamp endDate;
	
	private Integer pageNo;
	private Integer pageSize;
	private Boolean fetchAllRequest;
	

}

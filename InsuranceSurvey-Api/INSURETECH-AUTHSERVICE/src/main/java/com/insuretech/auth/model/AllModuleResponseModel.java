package com.insuretech.auth.model;

import java.util.List;

import lombok.Data;

@Data
public class AllModuleResponseModel {
	
	private Long totalRecords;
	private Integer pageNo;
	private Integer pageSize;
	
	private List<AllModuleRequestResponseModel> data;
 

}

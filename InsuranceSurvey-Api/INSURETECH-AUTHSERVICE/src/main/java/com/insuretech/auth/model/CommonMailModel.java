package com.insuretech.auth.model;

import java.util.List;
import java.util.Map;

import lombok.Data;

@Data
public class CommonMailModel {
	
	private String templateId;
	private Long insurenceGenId;
	private String companyGenId;
	private List<String> emailList;
	private Map<String,String> param;
	

}

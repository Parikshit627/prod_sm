package com.insuretech.auth.model;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AuthDetailModel{

	private String userName;
	private String userPassword;
	private String token;
	private boolean isAccessLogin;
//	private boolean isFirstLogin;
	private String professionalType;
	private String roleId;
	private String fullName;
	private String photoDocId;
	private String email;
	private long usedCredit;
	private long assignedCredit;
	
	private String companyGenId;
	private String logouuid;
	private String insurenceGenId;
	
	private String regAbbreviation;
	
	private List<String> service;	
	
	private String regCode;
	
	private String applicationType;
}

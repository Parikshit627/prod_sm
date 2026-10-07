package com.insuretech.auth.model;

import java.sql.Date;
import java.util.List;

import lombok.Data;

@Data
public class SaveUserRegistrationModel {

	private String userName;
	private String fullName;
	private String password;
	private String gender;
	private String emailId;
	private long phoneNo;
	private String professionalType;
	private String companyType;
	private String registrationBy;
	
	//Update
	private String pic;
    private String panNumber;
    private long aadharNumber;
    private String aadharDoc;
    private String licenseNumber;
    private Date licenseValidity;
    private String bankName;
    private String ifscCode;
    private long accountNumber;
    private String gstNumber;
    private String state;
    private String district;
    private long pinCode;
    private String landMark;
    private String location;
    private String workinCity;
    
    private String companyRegGenId;
    private String updateFor;
	private String logoUUID;
	private String logoName;
	private String signName;
	private String 	signUUID;
	

    private List<String> service;
    
    List<Long> branchIdList;
    
    private Boolean locked;
    
    private String regCode;
    private String regAbbreviation;
    
    
    private String otherPhoneNo;
    private List<BankAccountModel> bankAccounts;//abhi
   
	
}

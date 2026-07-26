package com.insuretech.survey.model;


import java.sql.Date;

import lombok.Data;

@Data
public class DocUUidModel {
	private String signName;
	private String 	signUUID;
	private String fullName;
	private String licenseNumber;
	private String emailId;
	private long phoneNo;
	private Date licenseValidity;

}

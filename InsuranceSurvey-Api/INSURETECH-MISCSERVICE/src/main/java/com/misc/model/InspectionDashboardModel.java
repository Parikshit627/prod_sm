package com.misc.model;

import java.math.BigDecimal;
import java.sql.Timestamp;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InspectionDashboardModel {

	 private Long inspectionGenId;
	    private String referenceNo;
	    private Timestamp assignmentDate;
	    private String assignmentTime;
	    private String caseType;
	    private String assignmentSource;
	    private String vehicleCategory;
	    private String assigningBank;
	    private String assigningBankName;
	    private String ownerName;
	    private String ownerPhone;
	    private String registrationNumber;
	    private String make;
	    private String model;
	    private String branch;
	    private String surveyor;
	    private String backOfficer;
	    private String createdBy;
	    private Integer currentStatus;
	    private String currentStatusDes;
	    private Timestamp createdDtm;
}

package com.insuretech.survey.model;

import lombok.Data;

@Data
public class CattleAnnexureChecklistModel {

	private Long cattleAnnexureChecklistGenId;

	private String insuredName;

	private String address;

	private String contactNo;

	private String dateTimeOfLoss;

	private String investigator;

	private String officeContent;

	// ---------- Checklist Items ----------

	private Boolean claimIntimation;

	private Boolean policy;

	private Boolean healthCertificate;

	private Boolean insuredStatement;

	private Boolean kyc;

	private Boolean neft;

	private Boolean bankLetter;

	private Boolean claimForm;

	private Boolean treatmentHistory;

	private Boolean postMortemReport;

	private Boolean valuationReport;

	private Boolean panchnama;

	private Boolean fir;

	private Boolean dischargeVoucher;

	private Boolean scCertificate;

	private Boolean tagNo;

	private Boolean photoVideoCarcass;

	private Boolean relevantEvidenceDocuments;
	
	private MetaDataModel metaData;
	
	

}

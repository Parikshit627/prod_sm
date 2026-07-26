package com.insuretech.survey.model;


import lombok.Data;

@Data
public class CattleAssessmentModel {
	private HealthCertificate healthCertificate;
	private TreatmentHistory treatmentHistory;
	private PostmortemDetails postmortemDetails; 
	private AnimalDetails animalDetails;
	private CauseOfDeath causeOfDeath;
	private Valuation valuation;
	private Assessment assessment;
	private Comments comments;
	private MetaData metaData;
	
	@Data
	public class  HealthCertificate{
		private String date;
		private String number;
		private String value;
	}
	@Data
	public class  TreatmentHistory{
		private String doctorName;
		private String diseaseStartDate;
		private String treatmentDetails;
	}
	@Data
	public class  PostmortemDetails{
		private String postmortemBy;
		private String deathDateTime;
		private String postmortemDateTime;
	}
	@Data
	public class  AnimalDetails{
		private String tagNo;
		private String tagIntact;
		private String breed;
		private String milkStatus;
		private String age;
		private String colour;
		private String horns;
		private String calving;
		private String marks;
		private String pregnancy;
		private String condition;
		private String others;
	}
	@Data
	public class  CauseOfDeath{
		private String description;
	}
	@Data
	public class  Valuation{
		private String valuationAtDeath;
		private String marketValue;
	}
	@Data
	public class  Assessment{
		private String valueAtCommencement;
		private String valueAtCommencementNotes;
		private String marketValueAtDeath;
		private String marketValueNotes;
		private String grossLoss;
		private String grossLossNotes;
		private String deductionPTD;
		private String deductionPTDNotes;
		private String lessExcess;
		private String lessExcessNotes;
		private String netLoss;
		private String netLossNotes;
	}
	@Data
	public class  Comments{
		private String assessmentComment;
	}
	@Data
	public class  MetaData{
		private String companyGenId;
		private long cattleIntimationGenId;
	}
	
}

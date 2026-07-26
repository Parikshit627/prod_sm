package com.insuretech.survey.model;

import java.sql.Timestamp;
import java.util.List;

import lombok.Data;

@Data
public class CattleCoordinatesModel {

	private Long cattleIntimationGenId;

	private String assetDetail;

	private String referenceNo;
	
	private String companyGenId;

	private List<Coordinates> coordinates;
	
	@Data
	public static class Coordinates{
		private Long cattleCoordinatesGenId;
		private String latitude;
		private String longitude;
		private String address;
		private Timestamp createdDtm;
		private Timestamp updatedDtm;
	}

}

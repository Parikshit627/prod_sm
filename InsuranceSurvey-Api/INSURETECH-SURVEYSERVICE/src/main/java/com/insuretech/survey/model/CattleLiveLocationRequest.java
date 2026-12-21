package com.insuretech.survey.model;

import lombok.Data;

@Data
public class CattleLiveLocationRequest {

	private Double latitude;
	private Double longitude;
	private Double locationAccuracy;
	private String locationCapturedDtm;
}

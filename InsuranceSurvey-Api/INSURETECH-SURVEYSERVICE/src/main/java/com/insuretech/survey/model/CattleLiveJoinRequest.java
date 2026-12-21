package com.insuretech.survey.model;

import lombok.Data;

@Data
public class CattleLiveJoinRequest {

	private Boolean consent;
	private String userAgent;
	private Double latitude;
	private Double longitude;
	private Double locationAccuracy;
	private String locationCapturedDtm;
}

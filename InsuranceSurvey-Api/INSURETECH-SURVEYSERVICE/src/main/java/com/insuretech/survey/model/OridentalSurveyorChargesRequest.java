package com.insuretech.survey.model;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class OridentalSurveyorChargesRequest {
	  private String chargesName;
	    private BigDecimal chargesAmount;
}

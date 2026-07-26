package com.insuretech.survey.model;

import java.math.BigDecimal;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Data
public class OrientalClaimAssessmentExcessRequest {
	private String excessName;
	private BigDecimal excessAmount;
}

package com.insuretech.survey.model;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class OrientalLineItemRequest {

	private String id;
	private String itemCode;
	private String itemDesc;
	private BigDecimal amount;
	private Integer igstRate;
	private BigDecimal estimatedAmount;
	private Integer cgstRate;
	private Integer sgstRate;
	private Integer itemDepreciationRate;
	private String estimatedAmountRemark;
	private String hsnCode;
	private String itemSubType;
	private String sideDesc;

}

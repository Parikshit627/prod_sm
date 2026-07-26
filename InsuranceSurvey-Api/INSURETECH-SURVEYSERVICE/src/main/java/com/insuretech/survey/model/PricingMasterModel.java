package com.insuretech.survey.model;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.List;

import lombok.Data;

@Data
public class PricingMasterModel {

	private String title;
    private Double price;
    private List<String> features;
}

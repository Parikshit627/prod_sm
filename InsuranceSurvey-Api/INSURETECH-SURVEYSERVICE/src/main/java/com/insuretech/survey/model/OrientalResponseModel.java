package com.insuretech.survey.model;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.insuretech.survey.entity.OrientalClaimDetails;
import com.insuretech.survey.entity.OrientalCoverDetails;
import com.insuretech.survey.entity.OrientalPolicyDetails;

import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class OrientalResponseModel {
	
	private String referenceNo;
	private OrientalClaimDetails claimDetails;
	private List<OrientalPolicyDetails> fetchDetailsLists;
    private List<OrientalCoverDetails> coverDetails;
    
}

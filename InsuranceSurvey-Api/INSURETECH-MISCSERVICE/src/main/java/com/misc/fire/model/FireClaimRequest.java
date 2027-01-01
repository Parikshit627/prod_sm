package com.misc.fire.model;

import com.misc.model.AboutClaimModel;

import lombok.Data;

@Data
public class FireClaimRequest {

    private AboutClaimModel.ReportHeader reportHeader;
    private AboutClaimModel.PolicyInformation policyInformation;
    private AboutClaimModel.InsuranceDetails insuranceDetails;
    private AboutClaimModel.AdditionalInformation additionalInformation;
    private AboutClaimModel.LossAndSurveyDetails lossAndSurveyDetails;
    private AboutClaimModel.Notes notes;
    private FireRequestMetadata metaData;
}

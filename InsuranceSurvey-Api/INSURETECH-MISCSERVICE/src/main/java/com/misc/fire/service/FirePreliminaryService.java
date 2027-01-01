package com.misc.fire.service;

import com.misc.fire.model.FireClaimRequest;
import com.misc.fire.model.FireLossRequest;
import com.misc.fire.model.FirePolicyRequest;
import com.misc.model.ResponseModel;

public interface FirePreliminaryService {

    ResponseModel saveAboutClaim(FireClaimRequest request);

    ResponseModel getAboutClaim(Long intimationGenId);

    ResponseModel saveAboutPolicy(FirePolicyRequest request);

    ResponseModel getAboutPolicy(Long intimationGenId);

    ResponseModel saveAboutLoss(FireLossRequest request);

    ResponseModel getAboutLoss(Long intimationGenId);

    ResponseModel getAboutLossTemplate();

    ResponseModel getPolicyTemplate();
}

package com.misc.fire.model;

import com.misc.model.PolicyApiRequestModel;

import lombok.Data;

@Data
public class FirePolicyRequest {

    private PolicyApiRequestModel.PolicyData data;
    private FireRequestMetadata metadata;
}

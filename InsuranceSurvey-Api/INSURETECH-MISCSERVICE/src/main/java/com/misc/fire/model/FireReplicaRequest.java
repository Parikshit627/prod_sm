package com.misc.fire.model;

import com.misc.common.model.MiscIntimationOverrides;

import lombok.Data;

@Data
public class FireReplicaRequest {

    private Long intimationGenId;
    private Long tempRefGenId;
    private String createdBy;
    private MiscIntimationOverrides intimation;
}

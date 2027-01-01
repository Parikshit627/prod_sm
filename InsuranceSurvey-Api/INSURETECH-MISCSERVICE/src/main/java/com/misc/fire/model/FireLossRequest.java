package com.misc.fire.model;

import com.misc.model.AboutLossModel;

import lombok.Data;

@Data
public class FireLossRequest {

    private String reportId;
    private String reportType;
    private String pageSection;
    private AboutLossModel.LossData data;
    private FireRequestMetadata metaData;
}

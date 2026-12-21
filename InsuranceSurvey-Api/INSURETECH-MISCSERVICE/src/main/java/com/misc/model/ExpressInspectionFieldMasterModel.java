package com.misc.model;


import lombok.Data;

@Data
public class ExpressInspectionFieldMasterModel {

    private Long fieldGenId;
    private String fieldName;
    private String defaultValue;
    private Integer displayOrder;
    private Boolean isActive;
}
package com.misc.model;


import lombok.Data;

@Data
public class ExpressInspectionFieldModel {

    private Long fieldGenId;
    private String fieldName;
    private String fieldValue;
    private Integer displayOrder;
    private Boolean isActive;
}
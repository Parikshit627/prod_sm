package com.misc.model;

import lombok.Data;

@Data
public class InspectionFieldModel {
    private Long inspFieldGenId;
    private String fieldName;
    private String fieldValue;
    private String statusClass;
    private Boolean isActive;
}
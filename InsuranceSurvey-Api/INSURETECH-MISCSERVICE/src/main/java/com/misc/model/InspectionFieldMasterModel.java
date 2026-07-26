package com.misc.model;


import lombok.Data;

@Data
public class InspectionFieldMasterModel {
    private Long fieldGenId;
    private String fieldName;
    private String fieldValue;
    private String statusClass;
    private Integer displayOrder;
    private Boolean isActive;
}
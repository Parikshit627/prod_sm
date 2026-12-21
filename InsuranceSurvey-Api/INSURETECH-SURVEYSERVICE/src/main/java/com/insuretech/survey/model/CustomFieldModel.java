package com.insuretech.survey.model;

import lombok.Data;

@Data
public class CustomFieldModel {
    private String name;
    private String value;
    private Long customFieldId;
}
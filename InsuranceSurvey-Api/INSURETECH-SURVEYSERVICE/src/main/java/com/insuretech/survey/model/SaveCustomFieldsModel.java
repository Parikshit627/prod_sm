package com.insuretech.survey.model;

import java.util.List;
import lombok.Data;

@Data
public class SaveCustomFieldsModel {

    private String referenceNo;

    private List<CustomFieldModel> customFields;
}
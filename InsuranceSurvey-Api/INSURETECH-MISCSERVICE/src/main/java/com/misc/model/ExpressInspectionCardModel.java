package com.misc.model;


import lombok.Data;
import java.util.List;

@Data
public class ExpressInspectionCardModel {

    private Long cardGenId;
    private Long inspectionGenId;
    private String companyGenId;
    private String cardName;
    private String cardType;
    private Boolean isActive;
    private List<ExpressInspectionFieldModel> fields;
}
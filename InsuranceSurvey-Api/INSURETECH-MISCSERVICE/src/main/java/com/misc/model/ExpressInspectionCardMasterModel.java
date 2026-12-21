package com.misc.model;


import lombok.Data;
import java.util.List;

@Data
public class ExpressInspectionCardMasterModel {

    private Long cardGenId;
    private String companyGenId;
    private String cardName;
    private String cardType;
    private Integer displayOrder;
    private Boolean isActive;
    private List<ExpressInspectionFieldMasterModel> fields;
}
package com.misc.model;


import lombok.Data;
import java.util.List;

@Data
public class InspectionCardMasterModel {
    private Long cardGenId;
    private String cardName;
    private String cardType;
    private Integer displayOrder;
    private Boolean isActive;
    private List<InspectionFieldMasterModel> fields;
}
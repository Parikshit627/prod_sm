package com.misc.model;

import java.util.List;
import lombok.Data;

@Data
public class InspectionFullSheetModel {
    private Long inspectionGenId;
    private String cardType; 
    private String updatedBy;
    private String createdBy;
    private List<InspectionCardModel> cards;
}
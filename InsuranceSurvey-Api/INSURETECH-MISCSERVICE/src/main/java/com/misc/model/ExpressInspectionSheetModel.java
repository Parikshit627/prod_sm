package com.misc.model;


import lombok.Data;
import java.util.List;

@Data
public class ExpressInspectionSheetModel {

    private Long inspectionGenId;
    private String companyGenId;
    private String cardType;
    
    private String note;
    private String recommendedForInsurance;

    private String createdBy;
    private String updatedBy;

    private List<ExpressInspectionCardModel> cards;
}
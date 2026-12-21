package com.misc.model;


import lombok.Data;
import java.util.List;

@Data
public class ExpressInspectionMasterModel {

    private String companyGenId;
    private String cardType;

    private List<ExpressInspectionCardMasterModel> cards;
}
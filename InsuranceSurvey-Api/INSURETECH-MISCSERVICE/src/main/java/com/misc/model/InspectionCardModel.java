package com.misc.model;

import java.util.List;
import lombok.Data;

@Data
public class InspectionCardModel {
    private Long inspCardGenId;
    private String cardName;
    private String colorCode;
    private List<InspectionFieldModel> fields;
}
package com.misc.model;


import lombok.Data;
import java.math.BigDecimal;

@Data
public class EngineeringEsrItemModel {
    private Integer row;
    private String batchSerial;
    private String productName;
    private String packingType;
    private Integer qtyDispatch;
    private BigDecimal qtyReceived;
    private BigDecimal shortQty;
    private String natureOfLoss;
}
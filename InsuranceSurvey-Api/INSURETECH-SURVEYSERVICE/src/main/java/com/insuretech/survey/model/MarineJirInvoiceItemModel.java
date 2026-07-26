package com.insuretech.survey.model;


import lombok.Data;

@Data
public class MarineJirInvoiceItemModel {
    private Long id;
    private Integer serialNo;
    private String batchSerialNo;
    private String productName;
    private String packingType;
    private Integer qtyDispatch;
    private Integer qtyReceived;
    private Integer qtyShort;
    private Integer qtyDamaged;
    private String natureOfLoss;
    private String lossPercentageRemark;
}
package com.insuretech.survey.model;


import lombok.Data;
//kishore
@Data
public class MarineInvoiceItemModel {
    private String id;
    private String srNo;
    private String invoiceNo;
    private String date;
    private String amount;
    private String ewayBillNo;
}
package com.insuretech.survey.entity;

//kishore
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "marine_invoice_items" , schema = "cattledb")
public class MarineInvoiceItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long cattleIntimationGenId;
    private String rowId;
    private String srNo;
    private String invoiceNo;
    private String date;
    private String amount;
    private String ewayBillNo;
}
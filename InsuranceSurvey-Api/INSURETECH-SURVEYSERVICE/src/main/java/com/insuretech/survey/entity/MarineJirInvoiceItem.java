package com.insuretech.survey.entity;


import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "marine_jir_invoice_items", schema = "cattledb")
public class MarineJirInvoiceItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long cattleIntimationGenId; // Linkage reference token identifier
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
package com.misc.entity;


import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Entity
@Table(name = "engineering_esr_items", schema = "cattledb")
public class EngineeringEsrItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long cattleIntimationGenId;
    private Integer row;

    private String batchSerial;
    private String productName;
    private String packingType;
    private Integer qtyDispatch;
    private BigDecimal qtyReceived; // Used for Estimated Amount
    private BigDecimal shortQty;    // Used for Labour Amount
    private String natureOfLoss;
}
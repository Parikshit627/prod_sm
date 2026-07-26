package com.insuretech.survey.entity;

//kishore
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "marine_ewaybill_items", schema = "cattledb")
public class MarineEWayBillItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long cattleIntimationGenId;
    private String rowId;
    private String ewayBillNo;
    private String validity;
    private String value;
    private String type;
}
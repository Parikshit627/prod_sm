package com.insuretech.survey.entity;

//kishore
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "marine_grlr_items", schema = "cattledb")
public class MarineGrLrItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long cattleIntimationGenId;
    private String rowId;
    private String grLrNo;
    private String date;
    private String endorsed;
}
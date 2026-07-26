package com.misc.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "inspection_card_field", schema="cattledb")
public class InspectionCardField {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "field_gen_id")
    private Long fieldGenId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_gen_id", nullable = false)
    private InspectionMasterCard  controlCard;

    @Column(name = "field_name", nullable = false)
    private String fieldName;

    @Column(name = "field_value")
    private String fieldValue; 

    @Column(name = "status_class")
    private String statusClass; 
    
    @Column(name = "is_active")
    private Boolean isActive = true;
}
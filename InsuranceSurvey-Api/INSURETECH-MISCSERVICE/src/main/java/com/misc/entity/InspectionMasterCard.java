package com.misc.entity;

import java.sql.Timestamp;
import java.util.List;
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "inspection_master_parts", schema="cattledb")
public class InspectionMasterCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_gen_id")
    private Long cardGenId;

    @Column(name = "inspection_gen_id")
    private Long inspectionGenId;

    @Column(name = "card_name", nullable = false)
    private String cardName;

    @Column(name = "card_type", nullable = false) 
    private String cardType; 


    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_by")
    private String createdBy;

    @Column(name = "created_dtm")
    private Timestamp createdDtm;

    @Column(name = "updated_by")
    private String updatedBy;

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;

    @OneToMany(mappedBy = "controlCard", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<InspectionCardField> fields;
}
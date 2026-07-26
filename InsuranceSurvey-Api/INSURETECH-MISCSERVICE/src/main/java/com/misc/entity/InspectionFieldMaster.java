package com.misc.entity;


import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "inspection_field_master", schema = "cattledb")
public class InspectionFieldMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "field_gen_id")
    private Long fieldGenId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_gen_id", nullable = false)
    private InspectionCardMaster cardMaster;

    @Column(name = "field_name", nullable = false)
    private String fieldName;

    @Column(name = "field_value")
    private String fieldValue;

    @Column(name = "status_class")
    private String statusClass;
    
    @Column(name = "display_order")
    private Integer displayOrder;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;
}
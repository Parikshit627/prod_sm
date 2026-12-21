package com.insuretech.survey.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "total_loss_custom_field", schema = "insuredb")
public class TotalLossCustomField {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long customFieldId;

    @Column(name = "reference_no", nullable = false)
    private String referenceNo;

    @Column(name = "field_name")
    private String fieldName;

    @Column(name = "field_value", columnDefinition = "TEXT")
    private String fieldValue;
}
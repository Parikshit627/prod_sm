
package com.misc.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "company_inspection_field_master", schema = "cattledb")
public class CompanyInspectionFieldMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "field_gen_id")
    private Long fieldGenId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_gen_id", nullable = false)
    private CompanyInspectionCardMaster cardMaster;

    @Column(name = "field_name", nullable = false)
    private String fieldName;

    @Column(name = "default_value", nullable = false)
    private String defaultValue = "SAFE";

    @Column(name = "display_order")
    private Integer displayOrder;

    @Column(name = "is_active")
    private Boolean isActive = true;
}

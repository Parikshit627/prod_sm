
package com.misc.entity;

import java.sql.Timestamp;
import java.util.List;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "company_inspection_card_master", schema = "cattledb")
public class CompanyInspectionCardMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_gen_id")
    private Long cardGenId;

    @Column(name = "company_gen_id", nullable = false)
    private String companyGenId;

    @Column(name = "card_type", nullable = false)
    private String cardType;

    @Column(name = "card_name", nullable = false)
    private String cardName;

    @Column(name = "display_order")
    private Integer displayOrder;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_dtm")
    private Timestamp createdDtm;

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;

    @OneToMany(
        mappedBy = "cardMaster",
        cascade = CascadeType.ALL,
        orphanRemoval = true,
        fetch = FetchType.LAZY
    )
    private List<CompanyInspectionFieldMaster> fields;
}

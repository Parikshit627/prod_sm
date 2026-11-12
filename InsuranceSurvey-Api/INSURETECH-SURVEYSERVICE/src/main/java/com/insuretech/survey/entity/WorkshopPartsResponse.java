
package com.insuretech.survey.entity;

import java.math.BigDecimal;
import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@NoArgsConstructor
@AllArgsConstructor
@Setter
@Getter
@Entity
@Table(
    name = "workshop_parts_response",
    schema = "insuredb",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_workshop_part_response",
            columnNames = {
                "company_gen_id",
                "insurence_gen_id",
                "reference_no",
                "asset_number",
                "sr_no"
            }
        )
    }
)
@ToString
public class WorkshopPartsResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_gen_id")
    private String companyGenId;

    @Column(name = "insurence_gen_id")
    private Long insurenceGenId;

    @Column(name = "reference_no")
    private String referenceNo;

    @Column(name = "asset_number")
    private String assetNumber;

    @Column(name = "sr_no")
    private Integer srNo;
    
    @Column(name = "assessment_part_id")
    private Long assessmentPartId;

    @Column(name = "part_name")
    private String partName;

    @Column(name = "estimated")
    private BigDecimal estimated;

    @Column(name = "allowed")
    private BigDecimal allowed;

    @Column(name = "status")
    private String status;

    @Column(name = "repairer_comment")
    private String repairerComment;

    @Column(name = "action")
    private Boolean action;

    @Column(name = "demanded_amount")
    private BigDecimal demandedAmount;

    @Column(name = "created_by")
    private String createdBy; 
    @Column(name = "created_dtm")
    private Timestamp createdDtm;
    @Column(name = "updated_by")
    private String updatedBy;
    @Column(name = "updated_dtm")
	private Timestamp updatedDtm;
}

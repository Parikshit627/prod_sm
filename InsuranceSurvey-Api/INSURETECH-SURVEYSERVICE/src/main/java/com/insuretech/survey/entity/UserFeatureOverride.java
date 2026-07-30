package com.insuretech.survey.entity;

import java.sql.Timestamp;

import jakarta.persistence.AccessType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Data;

@Entity
@Table(
    name = "user_feature_override",
    schema = "insuredb",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"company_gen_id", "feature_id"})
    }
)
@Data
public class UserFeatureOverride {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userFeatureOverrideGenId;

    @Column(name = "company_gen_id", nullable = false)
    private String companyGenId;
   

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "feature_id", nullable = false)
    private FeatureMaster feature;

    @Column(name = "access_grant", nullable = false)
    private Boolean accessGrant;

    @Column(name = "remarks")
    private String remarks;

 // Audit Fields
 	@Column(name = "created_by", length = 255)
 	private String createdBy;

 	@Column(name = "created_dtm")
 	private Timestamp createdDtm= new Timestamp(System.currentTimeMillis());

 	@Column(name = "updated_by", length = 255)
 	private String updatedBy;

 	@Column(name = "updated_dtm")
 	private Timestamp updatedDtm;
}
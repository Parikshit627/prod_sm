package com.insuretech.survey.entity;

import java.sql.Timestamp;

import org.hibernate.annotations.SQLRestriction;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "plan_feature_mapping", schema = "insuredb")
@Data
public class PlanFeatureMapping {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long planFeatureMapping;

    @ManyToOne
    @JoinColumn(name = "plan_id")
    private PricingMaster plan;

    @ManyToOne
    @JoinColumn(name = "feature_id")
    @SQLRestriction("is_active = true")
    private FeatureMaster feature;
    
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
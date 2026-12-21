package com.insuretech.survey.entity;

import java.math.BigDecimal;
import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;


@Data
@Entity
@Table(name = "totaloss_recommendation_template",  schema = "insuredb") 
public class TotalLossRecommendationTemplate {

	

 	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "recommendation_gen_id")
    private Long recommendationGenId;
 	
 	@Column(name = "template_name", length = 100)
    private String templateName;

    @Column(name = "recommendation_html", columnDefinition = "TEXT")
    private String recommendationHtml;

    @Column(name = "active")
    private Boolean active = true;
    
	@Column(name = "created_by")
    private String createdBy; 
    @Column(name = "created_dtm")
    private Timestamp createdDtm;
    @Column(name = "updated_by")
    private String updatedBy;
    @Column(name = "updated_dtm")
	private Timestamp updatedDtm;
}

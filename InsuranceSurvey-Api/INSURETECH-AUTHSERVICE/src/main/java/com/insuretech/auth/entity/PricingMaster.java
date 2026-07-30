package com.insuretech.auth.entity;

import java.sql.Timestamp;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "pricing_master", schema = "insuredb")
public class PricingMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long pricingGenId;

    @Column(name = "title")
    private String title;

    @Column(name = "price")
    private Double price;

    @Column(name = "features", columnDefinition = "TEXT")
    private String features;
    
    @Column(name = "is_active")
	private Boolean isActive = true;
    
    // Audit Fields
 	@Column(name = "created_by", length = 255)
 	private String createdBy;

	@Column(name = "created_dtm")
	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

	@Column(name = "updated_by", length = 255)
	private String updatedBy;

	@Column(name = "updated_dtm")
	private Timestamp updatedDtm;

	
}
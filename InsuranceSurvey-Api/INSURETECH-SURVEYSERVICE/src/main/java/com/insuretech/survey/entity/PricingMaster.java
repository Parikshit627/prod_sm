package com.insuretech.survey.entity;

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
    
    private String createdBy;

    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());
	private Timestamp updatedDtm;
	private String updatedBy;

	
}
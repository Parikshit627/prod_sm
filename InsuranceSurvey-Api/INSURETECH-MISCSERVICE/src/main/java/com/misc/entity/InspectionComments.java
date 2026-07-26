package com.misc.entity;

import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "inspection_comments", schema = "cattledb")
@NamedQuery(name = "InspectionComments.findAll", query = "SELECT a FROM InspectionComments a")
public class InspectionComments {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long inspectionCommentsGenId;
	
	private Long inspectionGenId;
	
	@Column(name = "comments", length = 500)
	private String comments;
	
	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());
	private Timestamp updatedDtm;

	private String createdByName; 
	private String createdBy;
	private String updatedBy;
	
}

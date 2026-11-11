package com.insuretech.survey.entity;

import java.io.Serializable;
import java.sql.Date;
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
@Table(name = "branding", schema = "insuredb")
@NamedQuery(name = "Branding.findAll", query = "SELECT a FROM Branding a")
public class Branding implements Serializable {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long brandingGenId;
	
	@Column(name = "name", length = 500,nullable=false)
 	private String name;
	
	@Column(name = "logo_uuid",nullable=false)
 	private String logoUuid;
	
 	@Column(name = "email")
 	private String email;
 	
 	@Column(name = "mobile")
 	private String mobile;
 	
 	@Column(name = "address")
 	private String address;
 	
 	@Column(name = "abbreviation")
 	private String abbreviation;
 	
 	@Column(name = "origin")
 	private String origin;
	
	@Column(name = "is_active")
 	private Boolean isActive;
	
 	@Column(name = "created_by", length = 255)
 	private String createdBy;

 	@Column(name = "created_dtm")
 	private Timestamp createdDtm= new Timestamp(System.currentTimeMillis());

 	@Column(name = "updated_by", length = 255)
 	private String updatedBy;

 	@Column(name = "updated_dtm")
 	private Timestamp updatedDtm;

}

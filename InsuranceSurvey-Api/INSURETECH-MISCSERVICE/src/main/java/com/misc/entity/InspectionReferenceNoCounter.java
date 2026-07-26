package com.misc.entity;

import java.sql.Timestamp;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "inspection_reference_no_counter", schema = "cattledb")
@NamedQuery(name = "InspectionReferenceNoCounter.findAll", query = "SELECT a FROM InspectionReferenceNoCounter a")
public class InspectionReferenceNoCounter {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long inspectionCounterGenId;
	
	private String regCode;
	private Integer counter;
	private String regAbbreviation;
	private String companyGenId;

    private Timestamp createdDtm;
	private Timestamp updatedDtm;
	private String createdBy;
	private String updatedBy;
	
}

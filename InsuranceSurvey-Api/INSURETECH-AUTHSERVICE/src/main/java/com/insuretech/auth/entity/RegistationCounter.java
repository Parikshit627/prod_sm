package com.insuretech.auth.entity;

import java.sql.Date;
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
@Table(name = "registation_counter", schema = "insuredb")
@NamedQuery(name="RegistationCounter.findAll", query="SELECT a FROM RegistationCounter a")
public class RegistationCounter {
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long regCounterGenId;
	
	private Integer counter;

    private Timestamp createdDtm;
	private Timestamp updatedDtm;
	private String createdBy;
	private String updatedBy;

}

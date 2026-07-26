package com.insuretech.auth.entity;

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
@Table(name = "services_provided", schema = "insuredb")
@NamedQuery(name = "ServicesProvided.findAll", query = "SELECT a FROM ServicesProvided a")
public class ServicesProvided {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long sr;
    
	@Column(unique=true)
	private String serviceId;
	
	private String serviceName;
	
	private Timestamp createdDtm;

}

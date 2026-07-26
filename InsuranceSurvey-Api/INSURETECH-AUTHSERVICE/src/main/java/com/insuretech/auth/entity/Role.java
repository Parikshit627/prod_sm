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
@Table(name = "role", schema = "insuredb")
@NamedQuery(name="Role.findAll", query="SELECT a FROM Role a")
public class Role {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long sr;
	
	@Column(unique = true)
	private String roleId;
	
	private String roleName;
	
	private Timestamp createdDtm;

	
			
}

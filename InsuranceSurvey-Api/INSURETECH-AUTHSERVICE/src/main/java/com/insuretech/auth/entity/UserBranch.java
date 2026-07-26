package com.insuretech.auth.entity;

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
@Table(name = "UserBranch", schema = "insuredb")
@NamedQuery(name = "UserBranch.findAll", query = "SELECT a FROM UserBranch a")
public class UserBranch {
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long sr;
	
	private String companyRegGenId;
	private Long regId;
	private Long branchGenId;
	
	private Timestamp createdDtm;
	private Timestamp updatedDtm;
	private String createdBY;
	private String updatedBy;
	
}

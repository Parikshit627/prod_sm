package com.insuretech.survey.entity;

import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@AllArgsConstructor
@Setter
@Getter
@Entity
@Table(name = "insurance_company_login", schema = "insuredb")
@NamedQuery(name = "InsuranceCompanyLogin.findAll", query = "SELECT a FROM InsuranceCompanyLogin a")
public class InsuranceCompanyLogin {
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long insuranceCompanyLoginGenId;

	@Column(nullable = false)
	private String companyName;
	
	@Column(name = "company_gen_id",nullable = false)
	private String companyGenId;
	
	@Column(nullable = false)
	private String userName;
	
	@Column(nullable = false)
	private String password;

	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

	private Timestamp updatedDtm;

	private String createdBy;
	private String updatedBy;
}

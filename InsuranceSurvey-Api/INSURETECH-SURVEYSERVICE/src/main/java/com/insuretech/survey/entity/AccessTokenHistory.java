package com.insuretech.survey.entity;

import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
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
@Table(name = "access_token_history", schema = "insuredb")
@NamedQuery(name = "AccessTokenHistory.findAll", query = "SELECT a FROM AccessTokenHistory a")
public class AccessTokenHistory {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long accessTokenHistoryGenId;
	
	@Column(nullable=false)
	private Long accessTokenGenId;
	
	@Column(nullable=false)
	private String companyName;
	
	@Column(columnDefinition = "TEXT", nullable = false)
	private String token;
	
	private String companyGenId;
	
	private Timestamp expiredDtm;
	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());
	
	private Timestamp updatedDtm;

	private String createdBy;
	private String updatedBy;
	
}

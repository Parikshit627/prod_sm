package com.insuretech.survey.entity;

import java.io.Serializable;
import java.sql.Timestamp;
import java.util.Set;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Data;

@Data
@Entity
@Table(name = "efficiency", schema = "insuredb")
@NamedQuery(name = "Efficiency.findAll", query = "SELECT a FROM Efficiency a")
public class Efficiency implements Serializable {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long efficiencyId;

	@Column(name = "used_name")
	private String userName;

	@Column(name = "used_credit")
	private long usedCredit;

	@Column(name = "assigned_credit")
	private long assignedCredit;

	@Column(name = "tat")
	private long tat;

	@ManyToOne
	@JoinColumn(name = "plan_id")
	private PricingMaster plan;
	
	@Transient	
	Set<String> features;

	@Column(name = "update_date")
	private Timestamp updateDate;

	@Column(name = "created_date")
	private Timestamp createdDate = new Timestamp(System.currentTimeMillis());

	private String CompanyRegGenId;

}

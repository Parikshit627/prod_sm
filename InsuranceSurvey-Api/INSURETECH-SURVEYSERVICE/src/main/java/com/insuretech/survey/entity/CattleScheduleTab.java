package com.insuretech.survey.entity;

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
@Table(name = "cattle_schedule_tab", schema = "cattledb")
@NamedQuery(name = "CattleScheduleTab.findAll", query = "SELECT a FROM CattleScheduleTab a")
public class CattleScheduleTab {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long cattleScheduleGenId;

	@Column(name = "cattle_intimation_gen_id")
	private Long cattleIntimationGenId;
	
	@Column(name = "schedule_recipient_authority", length = 200)
	private String scheduleRecipientAuthority;
	
	@Column(name = "schedule_company_name", length = 200)
	private String scheduleCompanyName;
	
	@Column(name = "schedule_company_address", length = 200)
	private String scheduleCompanyAddress;
	
	@Column(name = "schedule_content", columnDefinition = "TEXT")
	private String scheduleContent;
	
	@Column(name = "created_dtm")
	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

	@Column(name = "updated_dtm")
	private Timestamp updatedDtm;

	@Column(name = "created_by", length = 100)
	private String createdBy;

	@Column(name = "updated_by", length = 100)
	private String updatedBy;
}

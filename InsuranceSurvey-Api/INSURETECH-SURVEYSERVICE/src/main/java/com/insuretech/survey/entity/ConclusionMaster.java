package com.insuretech.survey.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.sql.Timestamp;
import java.util.List;

@Entity
@Data
@Table(name = "conclusion_master", schema = "cattledb")
public class ConclusionMaster {


	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long conclusionGenId;
	
	@Column(name = "non_motor_type", length = 50)
	private String nonMotorType;
	@Column(name = "html_body",columnDefinition = "TEXT")
	private String htmlBody;
	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

	private Timestamp updatedDtm;

	private String createdBy;
	private String updatedBy;
}

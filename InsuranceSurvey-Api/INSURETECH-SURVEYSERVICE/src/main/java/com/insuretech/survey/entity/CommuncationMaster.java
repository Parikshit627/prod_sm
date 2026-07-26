package com.insuretech.survey.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.sql.Timestamp;
import java.util.List;

@Entity
@Data
@Table(name = "communication_master", schema = "cattledb")
public class CommuncationMaster {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long communicationGenId;
	
	@Column(name = "non_motor_type", length = 50)
	private String nonMotorType;
	@Column(name = "html_body",columnDefinition = "TEXT")
	private String htmlBody;
	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

	private Timestamp updatedDtm;

	private String createdBy;
	private String updatedBy;

}

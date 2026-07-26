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
@Table(name = "state_master", schema = "insuredb")
@NamedQuery(name = "StateMaster.findAll", query = "SELECT a FROM StateMaster a")
public class StateMaster {
	
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "gen_id")
    private long genId;
	
	@Column(name = "state_name")
	private String stateName; 
	@Column(name = "state_code")
	private String stateCode; 
	
	@Column(name = "state_gst_code")
	private String stateGstCode; 
		
		@Column(name = "created_by")
	    private String createdBy; 
		
	    @Column(name = "created_dtm")
	    private Timestamp createdDtm;
	    
	    @Column(name = "updated_by")
	    private String updatedBy;
	    
	    @Column(name = "updated_dtm")
		private Timestamp updatedDtm;
}


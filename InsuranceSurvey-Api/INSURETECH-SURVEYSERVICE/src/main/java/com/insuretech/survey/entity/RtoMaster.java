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
@Table(name = "rto_master", schema = "insuredb")
@NamedQuery(name = "RtoMaster.findAll", query = "SELECT a FROM RtoMaster a")
public class RtoMaster {
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
	private long rtoGenId;
	
	private String rtoCode;
	private String rtoName;
	
	@Column(name = "created_by")
    private String createdBy; 
	
    @Column(name = "created_dtm")
    private Timestamp createdDtm;
    
    @Column(name = "updated_by")
    private String updatedBy;
    
    @Column(name = "updated_dtm")
	private Timestamp updatedDtm;
}

package com.insuretech.auth.entity;

import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
@Data
@Entity
	@Table(name = "common_info", schema = "insuredb")
	public class CommonInfo {

	    @Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	    @Column(name = "gen_id")
	    private Long genId;

	    @Column(name = "total_downloads")
	    private Long totalDownloads = 0L;
	    
	    @Column(length=20)
	    private String apkVersion;

	    @Column(name = "created_by")
	    private String createdBy;

	    @Column(name = "created_dtm")
	    private Timestamp createdDtm;

	    @Column(name = "updated_by")
	    private String updatedBy;

	    @Column(name = "updated_dtm")
	    private Timestamp updatedDtm;
}

package com.file.entity;

import java.sql.Timestamp;

import org.hibernate.annotations.DynamicInsert;

import jakarta.persistence.Basic;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "async_file_details", schema = "insuredb")
@NamedQuery(name = "AsyncFileDetails.findAll", query = "SELECT a FROM AsyncFileDetails a")
@DynamicInsert(false)
public class AsyncFileDetails {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long asyncFileGenId;

	@Basic(fetch = FetchType.LAZY)
	@Column(name = "compressed_json", columnDefinition = "BYTEA")
	private byte[] compressedJson;

	private String status;

	private String referenceNo;
	private Long insurenceGenId;

	private Integer retryCount = 0;
	private Timestamp lastAttemptTime;
	private String lastError;

	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());
	private Timestamp updatedDtm;

	private String createdBy;
	private String updatedBy;

}

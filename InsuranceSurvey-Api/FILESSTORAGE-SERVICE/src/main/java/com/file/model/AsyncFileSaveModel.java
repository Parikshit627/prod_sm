package com.file.model;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.annotation.JsonIgnore;

import lombok.Data;

@Data
public class AsyncFileSaveModel {
    
	
	private List<FileModel> images;
	private List<FileModel> documents;
	private List<FileModel> video;
	
//	@JsonIgnore
//	List<MultipartFile> images;
//	@JsonIgnore
//	List<MultipartFile> documents;
//	@JsonIgnore
//	List<MultipartFile> video;

	private String vehicleNumber;
	private String companyGenId;
	private String referenceNo;
	private Long insurenceGenId;
	private Long asyncFileGenId;
	
	private String createdBy;
	private String updatedBy;
	
	private String applicationType;

}

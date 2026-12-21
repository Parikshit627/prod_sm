package com.file.model;

import java.util.HashMap;
import java.util.List;

import lombok.Data;

@Data
public class AsyncFileSaveModel {
    
	
	private List<FileModel> images;
	private List<FileModel> documents;
	private List<FileModel> video;
	private HashMap<String,String> fileNames;
	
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

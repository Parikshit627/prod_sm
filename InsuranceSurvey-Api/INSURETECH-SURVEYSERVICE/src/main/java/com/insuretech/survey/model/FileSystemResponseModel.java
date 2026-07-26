package com.insuretech.survey.model;

import lombok.Data;

@Data
public class FileSystemResponseModel {
	
	private String docName;
	private String docType;
	private String base64Data;
	private byte[] fileBytes;
	private String uploadType;

}

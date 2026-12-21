package com.file.model;

import java.util.List;

import lombok.Data;

@Data
public class FileModel {

	private byte[] fileByte;
	private String originalFilename;
	private String contentType;
	private String docName;
	
}

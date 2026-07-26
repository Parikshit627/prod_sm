package com.alfresco.dms.service;

import org.springframework.web.multipart.MultipartFile;

import com.alfresco.dms.model.AlfrescoModel;

public interface AlfrescoService {
	
	 public AlfrescoModel uploadDocument(MultipartFile file) throws Exception;
	 
	 public AlfrescoModel uploadDocument(AlfrescoModel file) throws Exception;
	 
	 public AlfrescoModel getDocumentBase64(String documentUuid) throws Exception;
	 public String createFolder(String folderName) throws Exception;

}

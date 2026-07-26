package com.file.service;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.file.model.ApacheModel;
import com.file.model.AsyncFileSaveModel;
import com.file.model.ResponseModel;

public interface RestoreDBservice {
	public ResponseModel restoreDMS(Long startId, Long endId);
	
	public ResponseModel fetchFileFromFileSystem(String referenceNo, String type, int page, int size);
	
	 public ApacheModel uploadFile(MultipartFile file,String referenceNo,String uploadType);
	 
	 public ResponseModel getFileByReferenceNoAndUid(String uuid,String referenceNo,String uploadType);
	 
	 public ApacheModel uploadFileByRegAbbreviation(MultipartFile file,String regAbbreviation,String uploadType);
	 
	 public ApacheModel getFileByRegAbbreviationAndUid(String uuid,String regAbbreviation,String uploadType);
	 
	 public ResponseModel restorePendingDMS(List<String> documentId);
	 
	 public ResponseModel uploadsMultipleFile(AsyncFileSaveModel asyncFileSaveModel);
	 
	 public ResponseModel deleteFileByReferenceNoAndUid(String uuid,String referenceNo,String uploadType);
	 
//	 public void uploadsAsyncMultipleFile(AsyncFileSaveModel asyncFileSaveModel);
	 
//	 public FinalDocumentSubmission mapFileDocumentSubmission(AsyncFileSaveModel asyncFileSaveModel,String fileName,String docUUID,String uploadType);
	 
	 
	 
	 
	 
	
}

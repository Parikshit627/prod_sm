package com.file.controller;

import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.file.constant.CommonConstants;
import com.file.entity.AsyncFileDetails;
import com.file.model.ApacheModel;
import com.file.model.AsyncFileSaveModel;
import com.file.model.FileModel;
import com.file.model.ResponseModel;
import com.file.repo.AsyncFileDetailsRepo;
import com.file.service.RestoreDBservice;
import com.file.serviceImpl.AsyncFileProcessor;
import com.file.util.FileUtil;

@RestController
@RequestMapping("/restore")
//@CrossOrigin
public class RetoreDBController {

	Logger log = LoggerFactory.getLogger(RetoreDBController.class);

	@Autowired
	RestoreDBservice retoreDB;

	@Autowired
	AsyncFileDetailsRepo asyncFileDetailsRepo;

	@Autowired
	AsyncFileProcessor asyncFileProcessor;
	
	@Value("${ANALYTICS_HTML}")
	private String analyticsHtml;

	@PostMapping("/restoreDMS")
	public ResponseModel restoreDMS(@RequestParam Long startId, @RequestParam Long endId) {
		String methodName = "restoreDMS";
		try {
			return retoreDB.restoreDMS(startId, endId);
		} catch (Exception e) {
			return null;
		}
	}

	@PostMapping("/restorePendingDMS")
	public ResponseModel restorePendingDMS(@RequestParam List<String> documentId) {
		String methodName = "restoreDMS";
		try {
			return retoreDB.restorePendingDMS(documentId);
		} catch (Exception e) {
			return null;
		}
	}

//	@GetMapping("/fetchFileFromFileSystem")
//	public ResponseModel fetchFileFromFileSystem(@RequestParam String referenceNo,@RequestParam String type) {
//		String methodName = "fetchFileFromFileSystem";
//		try {
//			log.info("Request : Finding  All Documents By  referenceNo :  "+referenceNo
//					+ " Method Name" + methodName + " Class : " + this.getClass());
//			
//			return retoreDB.fetchFileFromFileSystem(referenceNo,type);
//
//		} catch (Exception e) {
//			log.error("Respond : An error occurred while Finding  All Documents By  referenceNo : "+referenceNo+", error : "+ e);
//			return null;
//		}
//	}
//	

	@GetMapping("/fetchFileFromFileSystem")
	public ResponseModel fetchFileFromFileSystem(@RequestParam String referenceNo, @RequestParam String type,
			@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
		return retoreDB.fetchFileFromFileSystem(referenceNo, type, page, size);
	}

	@PostMapping("/uploadFile")
	public ApacheModel uploadFile(@RequestParam MultipartFile file, @RequestParam String referenceNo,
			@RequestParam String uploadType) {
		String methodName = "uploadFile";
		try {
			log.info("Request : upload file By  referenceNo :  " + referenceNo + " Method Name" + methodName
					+ " Class : " + this.getClass());

			return retoreDB.uploadFile(file, referenceNo, uploadType);

		} catch (Exception e) {
			log.error("Respond : An error occurred while uploading file By  referenceNo : " + referenceNo + ", error : "
					+ e);
			e.printStackTrace();
			return null;
		}
	}

	@GetMapping("/getFileByReferenceNoAndUid")
	public ResponseModel getFileByReferenceNoAndUid(@RequestParam String uuid, @RequestParam String referenceNo,
			@RequestParam String uploadType) {
		String methodName = "getFileByReferenceNoAndUid";
		try {
			log.info("Request : upload file By  referenceNo :  " + referenceNo + " Method Name" + methodName
					+ " Class : " + this.getClass());

			return retoreDB.getFileByReferenceNoAndUid(uuid, referenceNo, uploadType);

		} catch (Exception e) {
			log.info("Response : No data found By  referenceNo :  " + referenceNo + " Method Name" + methodName
					+ " Class : " + this.getClass());
			return null;
		}
	}

	@PostMapping("/uploadFileByRegAbbreviation")
	public ApacheModel uploadFileByRegAbbreviation(@RequestParam MultipartFile file,
			@RequestParam String regAbbreviation, String uploadType) {
		String methodName = "uploadFileByRegAbbreviation";
		try {
			log.info("Request : upload file By  regAbbreviation :  " + regAbbreviation + ", uploadType : " + uploadType
					+ " Method Name " + methodName + " Class : " + this.getClass());

			return retoreDB.uploadFileByRegAbbreviation(file, regAbbreviation, uploadType);

		} catch (Exception e) {
			log.error("Respond : An error occurred while uploading file By  referenceNo : " + regAbbreviation
					+ ", uploadType : " + uploadType + ", error : " + e);
			e.printStackTrace();
			return null;
		}
	}

	@GetMapping("/getFileByRegAbbreviationAndUid")
	public ApacheModel getFileByRegAbbreviationAndUid(@RequestParam String uuid, @RequestParam String regAbbreviation,
			String uploadType) {
		String methodName = "uploadFileByRegAbbreviation";
		try {
			log.info("Request : upload file By  regAbbreviation :  " + regAbbreviation + ", uploadType : " + uploadType
					+ " Method Name " + methodName + " Class : " + this.getClass());

			return retoreDB.getFileByRegAbbreviationAndUid(uuid, regAbbreviation, uploadType);

		} catch (Exception e) {
			log.error("Respond : An error occurred while uploading file By  referenceNo : " + regAbbreviation
					+ ", uploadType : " + uploadType + ", error : " + e);
			e.printStackTrace();
			return null;
		}
	}

	@PostMapping(value = "/uploadsMultipleFile", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseModel uploadsMultipleFile(@RequestPart("asyncFileSaveModel") AsyncFileSaveModel asyncFileSaveModel,
			@RequestPart(value = "images", required = false) List<MultipartFile> images,
			@RequestPart(value = "documents", required = false) List<MultipartFile> documents,
			@RequestPart(value = "video", required = false) List<MultipartFile> video) {
		String methodName = "uploadsMultipleFile";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : files request saving in DB and append in queue , : InsurenceGenId "
					+ asyncFileSaveModel.getInsurenceGenId() + " Method Name " + methodName + " Class : "
					+ this.getClass());

			if ((asyncFileSaveModel.getInsurenceGenId() != null && asyncFileSaveModel.getInsurenceGenId() != 0L)
					&& (asyncFileSaveModel.getReferenceNo() != null
							&& !asyncFileSaveModel.getReferenceNo().trim().equals(""))
					&& (asyncFileSaveModel.getVehicleNumber() != null
							&& !asyncFileSaveModel.getVehicleNumber().trim().equals(""))
					&& (asyncFileSaveModel.getCompanyGenId() != null
							&& !asyncFileSaveModel.getCompanyGenId().trim().equals(""))) {
				if (images != null && !images.isEmpty()) {
					asyncFileSaveModel.setImages(convertToBytes(images,asyncFileSaveModel));
//					asyncFileSaveModel.setImages(images);

				}
				if (documents != null && !documents.isEmpty()) {
					asyncFileSaveModel.setDocuments(convertToBytes(documents,asyncFileSaveModel));
//					asyncFileSaveModel.setDocuments(documents);
				}
				if (video != null && !video.isEmpty()) {
					asyncFileSaveModel.setVideo(convertToBytes(video,asyncFileSaveModel));
//					asyncFileSaveModel.setVideo(video);
				}
				response = retoreDB.uploadsMultipleFile(asyncFileSaveModel);
			} else {
				response.setMessage("Invalid parameter ");
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				log.info(
						"Response : Invalid parameter " + " Method Name " + methodName + " Class : " + this.getClass());
			}

		} catch (Exception e) {
			e.printStackTrace();
			log.error("Response : Exception files request saving in DB and append in queue , : InsurenceGenId "
					+ asyncFileSaveModel.getInsurenceGenId() + " Method Name " + methodName + " Class : "
					+ this.getClass());
			response.setMessage("Exception : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		}
		return response;
	}

	private List<FileModel> convertToBytes(List<MultipartFile> files,AsyncFileSaveModel asyncFileSaveModel) throws IOException {
		List<FileModel> list = new ArrayList<>();
		
		HashMap<String,String> fileNames=asyncFileSaveModel.getFileNames();
		for (MultipartFile file : files) {
			FileModel fileModel = new FileModel();
			fileModel.setFileByte(file.getBytes());
			fileModel.setOriginalFilename(file.getOriginalFilename());
			fileModel.setContentType(file.getContentType());
			list.add(fileModel);
			
			if(fileNames!=null && fileNames.containsKey(file.getOriginalFilename())) {
				fileModel.setDocName(fileNames.get(file.getOriginalFilename()));
			}
		}
		return list;
	}

	@PostMapping("/async/retry")
	public ResponseModel retryAsyncJob(@RequestParam Long asyncFileGenId) {
		String methodName = "retryAsyncJob";
		ResponseModel response = new ResponseModel();
		
		try {
			log.info("Request : retry failed ,pending ,processing  request , : asyncFileGenId "
					+ asyncFileGenId + " Method Name " + methodName + " Class : "
					+ this.getClass());

		AsyncFileDetails job = asyncFileDetailsRepo.findById(asyncFileGenId).orElse(null);

		if (job == null) {
			
			log.info("Request : Not Found -- AsyncFileDetails by  asyncFileGenId :, : asyncFileGenId "
					+ asyncFileGenId + " Method Name " + methodName + " Class : "
					+ this.getClass());
			
			response.setHttpStatus(HttpStatus.NOT_FOUND);
			response.setMessage("Not Found -- AsyncFileDetails by  asyncFileGenId : "+asyncFileGenId);
			return response;
		}

		if (CommonConstants.ASYNC_STATUS_SUCCESS.equals(job.getStatus())) {
			 
			log.info("Request : Not Found -- AsyncFileDetails by  asyncFileGenId :, : asyncFileGenId "
					+ asyncFileGenId + " Method Name " + methodName + " Class : "
					+ this.getClass());
			
			response.setHttpStatus(HttpStatus.BAD_REQUEST);
			response.setMessage("Job already completed successfully");
			return response;
		}
		
		if(job.getRetryCount()==null) {
			job.setRetryCount(0);
		}

		job.setStatus(CommonConstants.ASYNC_STATUS_FAILED);
		asyncFileDetailsRepo.save(job);

		asyncFileProcessor.processAsyncJob(asyncFileGenId);
		
		response.setHttpStatus(HttpStatus.OK);
		response.setMessage("Retry triggered successfully");
		
		}
		
		catch (Exception e) {
			e.printStackTrace();
			log.error("Response : Exception retry failed ,pending ,processing  request , : asyncFileGenId "
					+ asyncFileGenId + " Method Name " + methodName + " Class : "
					+ this.getClass());
			response.setMessage("Exception : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		}
		
		return response;
	}
	
	@PostMapping("/deleteFileByReferenceNoAndUid")
	public ResponseModel deleteFileByReferenceNoAndUid(@RequestParam("uuid") String uuid, @RequestParam("referenceNo") String referenceNo,
			@RequestParam("uploadType") String uploadType) {
		String methodName = "deleteFileByReferenceNoAndUid";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : delete file By  referenceNo :  " + referenceNo + " Method Name" + methodName + " Class : "
					+ this.getClass());
			
			if(uuid ==null || uuid.isBlank() || referenceNo ==null || referenceNo.isBlank() || uploadType ==null || uploadType.isBlank()) {
				log.info("Response : Invalid parameter " + " Method Name" + methodName + " Class : "
						+ this.getClass());
				response.setMessage("failed");
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
			}else {
				response=retoreDB.deleteFileByReferenceNoAndUid(uuid, referenceNo, uploadType);
			}

		} catch (Exception e) {
			log.info("Response : No data found By  referenceNo :  " + referenceNo + " Method Name" + methodName
					+ " Class : " + this.getClass());
			response.setMessage("failed");
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		}
		return response;
	}


	@GetMapping("/analyticsHtml")
	public ResponseEntity<Resource> getAnalyticsHtml() throws IOException {

	    Path path = Paths.get(analyticsHtml);
	    Resource resource = new UrlResource(path.toUri());

	    if (!resource.exists()) {
	        throw new RuntimeException("File not found: " + analyticsHtml);
	    }

	    return ResponseEntity.ok()
	            .contentType(MediaType.TEXT_HTML)
	            .body(resource);
	}
	
	@PostMapping(value = "/pdfToExcel", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<byte[]> convert(@RequestPart("file") MultipartFile file) throws Exception {
     //   byte[] excelBytes = FileUtil.convertPdfToExcelNew1(file.getInputStream());
    	byte[] excelBytes = FileUtil.convertWithTabula(file.getInputStream());	
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        // This makes Postman/Browser download the file
        headers.setContentDisposition(ContentDisposition.attachment()
                .filename("converted_data.xlsx")
                .build());

        return new ResponseEntity<>(excelBytes, headers, HttpStatus.OK);
    }
	
	
}

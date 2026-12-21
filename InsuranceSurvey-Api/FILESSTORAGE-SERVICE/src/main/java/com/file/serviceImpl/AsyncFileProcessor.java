package com.file.serviceImpl;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.zip.GZIPInputStream;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.file.constant.CommonConstants;
import com.file.customException.NonRetryableException;
import com.file.entity.AsyncFileDetails;
import com.file.entity.CattleIntimationDetails;
import com.file.entity.FinalDocumentSubmission;
import com.file.entity.UserSurveyorBasicDetails;
import com.file.model.ApacheModel;
import com.file.model.AsyncFileSaveModel;
import com.file.model.FileModel;

@Service
public class AsyncFileProcessor extends AbstractMasterRepository {

	Logger log = LoggerFactory.getLogger(RetoreDBServiceImpl.class);

	@Value("${Upload_DIR}")
	private String uploadDirPath;
	
	
	@Value("${BASE_DELAY_SECONDS}")
	private Integer BASE_DELAY_SECONDS;
	@Value("${MAX_DELAY_SECONDS}")
	private Integer MAX_DELAY_SECONDS;
	@Value("${MAX_RETRIES}")
	private Integer MAX_RETRIES;

	@Async("taskExecutor")
	public void uploadsAsyncMultipleFile(AsyncFileSaveModel asyncFileSaveModel) {
//		ResponseModel response = new ResponseModel();
		String methodName = "uploadsMultipleFile";
		try {
			log.info("Request : files saving in filesystem , : InsurenceGenId " + asyncFileSaveModel.getInsurenceGenId()
					+ " Method Name " + methodName + " Class : " + this.getClass());

			if (asyncFileSaveModel.getImages() != null && !asyncFileSaveModel.getImages().isEmpty()) {

				List<FinalDocumentSubmission> imagesList = new ArrayList<>();

				for (FileModel image : asyncFileSaveModel.getImages()) {

					ApacheModel uploadedImage = uploadFile(image.getFileByte(),image.getOriginalFilename(), asyncFileSaveModel.getReferenceNo(),
							CommonConstants.DOC_TYPE_FOLDER_IMAGES);
					
					String fileName = image.getDocName().isBlank()!=true?image.getDocName():image.getOriginalFilename(); 

					if (uploadedImage.getUuid() != null && !uploadedImage.getUuid().trim().equals("")) {
						FinalDocumentSubmission finalDocumentSubmission = mapFileDocumentSubmission(asyncFileSaveModel,
								fileName, uploadedImage.getUuid(),
								CommonConstants.FILE_DOCUMENT_SUB_IMAGES);

						if (finalDocumentSubmission != null) {
							imagesList.add(finalDocumentSubmission);
						}
					}

				}

				if (!imagesList.isEmpty()) {
					repo.saveAllAndFlush(imagesList);
				}

			}
			if (asyncFileSaveModel.getDocuments() != null && !asyncFileSaveModel.getDocuments().isEmpty()) {
				List<FinalDocumentSubmission> documentsList = new ArrayList<>();

				for (FileModel document : asyncFileSaveModel.getDocuments()) {

					String fileName = document.getDocName().isBlank()!=true?document.getDocName():document.getOriginalFilename(); 
					
					ApacheModel uploadedImage = uploadFile(document.getFileByte(),document.getOriginalFilename(), asyncFileSaveModel.getReferenceNo(),
							CommonConstants.DOC_TYPE_FOLDER_DOCUMENT);

					if (uploadedImage.getUuid() != null && !uploadedImage.getUuid().trim().equals("")) {
						FinalDocumentSubmission finalDocumentSubmission = mapFileDocumentSubmission(asyncFileSaveModel,
								fileName, uploadedImage.getUuid(),
								CommonConstants.DOC_TYPE_FOLDER_DOCUMENT);

						if (finalDocumentSubmission != null) {
							documentsList.add(finalDocumentSubmission);
						}
					}

				}

				if (!documentsList.isEmpty()) {
					repo.saveAllAndFlush(documentsList);

					CattleIntimationDetails cattleIntimationDetails = cattleIntimationDetailsRepo
							.findByReferenceNo(asyncFileSaveModel.getReferenceNo());

					if (cattleIntimationDetails != null) {
//						asyncFileSaveModel.setApplicationType(CommonConstants.INVOICE_TYPE_CATTLE);
						if (cattleIntimationDetails.getDocSubmitted() == null
								|| cattleIntimationDetails.getDocSubmitted() != true) {
							cattleIntimationDetails.setCurrentStatus(CommonConstants.DOC_IMG_UPLOAD_APK);
							cattleIntimationDetails.setDocSubmitted(true);
							cattleIntimationDetailsRepo.save(cattleIntimationDetails);
						}
					} else {

						UserSurveyorBasicDetails userSurveyorBasicDetails = userSurveyorBasicDetailsRepo
								.findByInsuranceClaimId(asyncFileSaveModel.getInsurenceGenId());

						if (userSurveyorBasicDetails != null) {
							if (userSurveyorBasicDetails.getDocSubmitted() == null
									|| userSurveyorBasicDetails.getDocSubmitted() != true) {
								userSurveyorBasicDetails.setCurrentStatus(CommonConstants.DOC_IMG_UPLOAD_APK);
								userSurveyorBasicDetails.setDocSubmitted(true);
								userSurveyorBasicDetailsRepo.save(userSurveyorBasicDetails);
							}
						}

					}
				}
			}

			if (asyncFileSaveModel.getVideo() != null && !asyncFileSaveModel.getVideo().isEmpty()) {
				List<FinalDocumentSubmission> videosList = new ArrayList<>();

				for (FileModel video : asyncFileSaveModel.getVideo()) {

					String fileName = video.getDocName().isBlank()!=true?video.getDocName():video.getOriginalFilename(); 
					
					ApacheModel uploadedImage = uploadFile(video.getFileByte(),video.getOriginalFilename(), asyncFileSaveModel.getReferenceNo(),
							CommonConstants.DOC_TYPE_FOLDER_VIDEO);

					if (uploadedImage.getUuid() != null && !uploadedImage.getUuid().trim().equals("")) {
						FinalDocumentSubmission finalDocumentSubmission = mapFileDocumentSubmission(asyncFileSaveModel,
								fileName, uploadedImage.getUuid(),
								CommonConstants.DOC_TYPE_FOLDER_VIDEO);

						if (finalDocumentSubmission != null) {
							videosList.add(finalDocumentSubmission);
						}
					}

				}

				if (!videosList.isEmpty()) {
					repo.saveAllAndFlush(videosList);
				}
			}

			AsyncFileDetails asyncFileDetails = asyncFileDetailsRepo.findById(asyncFileSaveModel.getAsyncFileGenId())
					.orElse(null);
			AsyncFileDetails savedAsyncFileDetails = null;

			if (asyncFileDetails != null) {
				asyncFileDetails.setStatus(CommonConstants.ASYNC_STATUS_SUCCESS);
				asyncFileDetails.setCompressedJson(null);
				asyncFileDetails.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
				savedAsyncFileDetails = asyncFileDetailsRepo.save(asyncFileDetails);
			}

			log.info("Reposnse : files saving in successfully , : InsurenceGenId "
					+ asyncFileSaveModel.getInsurenceGenId() + ", AsyncFileGenId : "
					+ savedAsyncFileDetails.getAsyncFileGenId() + " Method Name " + methodName + " Class : "
					+ this.getClass());

//			response.setMessage(
//					"files saving in Accepted -- AsyncFileGenId : " + savedAsyncFileDetails.getAsyncFileGenId());
//			response.setHttpStatus(HttpStatus.OK);

		} catch (Exception e) {
			e.printStackTrace();
			log.error("Response : Exception occure while files saving in filesystem , : InsurenceGenId "
					+ asyncFileSaveModel.getInsurenceGenId() + " Method Name " + methodName + " Class : "
					+ this.getClass());

			AsyncFileDetails asyncFileDetails = asyncFileDetailsRepo.findById(asyncFileSaveModel.getAsyncFileGenId())
					.orElse(null);

			if (asyncFileDetails != null) {
				asyncFileDetails.setStatus(CommonConstants.ASYNC_STATUS_FAILED);
				asyncFileDetails.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
				asyncFileDetailsRepo.save(asyncFileDetails);
			}
//			response.setMessage("Exception : " + e.getLocalizedMessage());
//			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);

		}
//		return response;
	}

	public ApacheModel uploadFile(byte[] fileBytes, String originalFilename, String referenceNo, String uploadType) throws Exception {
		String methodName = "uploadFile";
		ApacheModel response = new ApacheModel();

//		try {
			log.info("Request : upload file By referenceNo : {} Method : {} Class : {}", referenceNo, methodName,
					this.getClass());

			if (referenceNo == null || referenceNo.trim().isEmpty()) {
				response.setMessage("Invalid referenceNo");
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				return response;
			}

			if (fileBytes == null || fileBytes.length == 0) {
				response.setMessage("File content is empty");
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				return response;
			}

			if (originalFilename == null || !originalFilename.contains(".")) {
				response.setMessage("Invalid file name");
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				return response;
			}

			String[] parts = referenceNo.split("/");
			String companyDir = Paths.get(uploadDirPath, parts[1], parts[2]).toString();
			String folderName = referenceNo.replace('/', '-');

			uploadType = uploadType.trim();
			String docTypeFolder;

			if (uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_DOCUMENT)) {
				docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_DOCUMENT;
			} else if (uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_IMAGES)) {
				docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_IMAGES;
			} else if (uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_REPORT)) {
				docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_REPORT;
			} else if (uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_VIDEO)) {
				docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_VIDEO;
			} else if (uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_AI_RESOURCES)) {
				docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_AI_RESOURCES;
			} else {
				response.setMessage("Invalid uploadType");
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				return response;
			}

			Path resourceDir = Paths.get(companyDir, folderName, docTypeFolder);
			Files.createDirectories(resourceDir);

			String extension = originalFilename.substring(originalFilename.lastIndexOf("."));
			String fileName = UUID.randomUUID().toString() + extension;

			Path destination = resourceDir.resolve(fileName);
			Files.write(destination, fileBytes, StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING);

			response.setUuid(fileName);
			response.setFileName(originalFilename);
			response.setMessage("Success");
			response.setHttpStatus(HttpStatus.OK);

//		} catch (Exception e) {
//			log.error("Error while uploading file referenceNo : {}", referenceNo, e);
//			response.setMessage("Error : " + e.getLocalizedMessage());
//			response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
//		}

		return response;
	}

	public FinalDocumentSubmission mapFileDocumentSubmission(AsyncFileSaveModel asyncFileSaveModel, String fileName,
			String docUUID, String uploadType) {

		FinalDocumentSubmission finalDocumentSubmission = new FinalDocumentSubmission();

		try {

			finalDocumentSubmission.setDocUuid(docUUID);
			finalDocumentSubmission.setDocName(fileName);
			finalDocumentSubmission.setInsurenceGenId(asyncFileSaveModel.getInsurenceGenId());
			finalDocumentSubmission.setReferenceNo(asyncFileSaveModel.getReferenceNo());
			finalDocumentSubmission.setVehicleNumber(asyncFileSaveModel.getVehicleNumber());
			finalDocumentSubmission.setCompanyGenId(asyncFileSaveModel.getCompanyGenId());
			finalDocumentSubmission.setDocType(uploadType);
			finalDocumentSubmission.setDocUploadTime(new Timestamp(System.currentTimeMillis()));
			finalDocumentSubmission.setUploadType(uploadType);

			int dotIndex = fileName.lastIndexOf(".");
			if (dotIndex != -1) {
				String extension = fileName.substring(dotIndex+1);
				finalDocumentSubmission.setDocType(extension);
			}

		} catch (Exception e) {
			e.printStackTrace();

			return null;
		}
		return finalDocumentSubmission;
	}
	

	public void processAsyncJob(Long asyncFileGenId) {
		String methodName = "processAsyncJob";
		
		log.info("Request : manually upload files By asyncFileGenId : {} Method : {} Class : {}", asyncFileGenId, methodName,
				this.getClass());

	    AsyncFileDetails job =
	        asyncFileDetailsRepo.findById(asyncFileGenId).orElse(null);

	    if (job == null) return;

	    // Idempotency guard
	    if (CommonConstants.ASYNC_STATUS_SUCCESS.equals(job.getStatus())) {
	        log.info("Job {} already SUCCESS, skipping", asyncFileGenId);
	        return;
	    }

	    try {
	        markProcessing(job);

	        AsyncFileSaveModel model = rebuildModel(job);
	        model.setAsyncFileGenId(asyncFileGenId);

	        uploadsAsyncMultipleFile(model);

	        markSuccess(job);
	        
	        log.info("Response :successfully  manually uploaded files By asyncFileGenId : {} Method : {} Class : {}", asyncFileGenId, methodName,
					this.getClass());

	    } catch (Exception e) {
	        markFailed(job, e);
	        
	        log.error("Response :exception occur while manually uploading files By asyncFileGenId : {} Method : {} Class : {}", asyncFileGenId, methodName,
					this.getClass());
	    }
	}
	
	private AsyncFileSaveModel rebuildModel(AsyncFileDetails job) throws Exception {

	    byte[] compressed = job.getCompressedJson();

	    if (compressed == null) {
	        throw new Exception("Compressed JSON missing");
	    }

	    String json = decompress(compressed);

	    ObjectMapper mapper = new ObjectMapper();
	    return mapper.readValue(json, AsyncFileSaveModel.class);
	}

	
	public static String decompress(byte[] compressed) {
		try (GZIPInputStream gis = new GZIPInputStream(new ByteArrayInputStream(compressed));
				InputStreamReader reader = new InputStreamReader(gis, StandardCharsets.UTF_8);
				BufferedReader in = new BufferedReader(reader)) {
			return in.lines().collect(Collectors.joining());
		} catch (IOException e) {
			throw new RuntimeException("JSON decompression failed", e);
		}
	}
	
	
	private void markProcessing(AsyncFileDetails job) {
	    job.setStatus(CommonConstants.ASYNC_STATUS_PROCESSING);
	    job.setLastAttemptTime(new Timestamp(System.currentTimeMillis()));
	    asyncFileDetailsRepo.save(job);
	}

	private void markSuccess(AsyncFileDetails job) {
	    job.setStatus(CommonConstants.ASYNC_STATUS_SUCCESS);
	    job.setCompressedJson(null); // cleanup only on success
	    job.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
	    asyncFileDetailsRepo.save(job);
	}

	private void markFailed(AsyncFileDetails job, Exception e) {
	    job.setRetryCount(job.getRetryCount() + 1);
	    job.setLastError(e.getMessage());
	    job.setStatus(
	        job.getRetryCount() >= MAX_RETRIES
	            ? CommonConstants.ASYNC_STATUS_PERMANENT_FAILED
	            : CommonConstants.ASYNC_STATUS_FAILED
	    );
	    job.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
	    asyncFileDetailsRepo.save(job);
	}



}

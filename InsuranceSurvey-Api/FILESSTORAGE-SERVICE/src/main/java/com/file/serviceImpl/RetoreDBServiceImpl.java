package com.file.serviceImpl;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileWriter;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.file.constant.CommonConstants;
import com.file.entity.AsyncFileDetails;
import com.file.entity.FinalDocumentSubmission;
import com.file.model.ApacheModel;
import com.file.model.AsyncFileSaveModel;
import com.file.model.FileSystemResponseModel;
import com.file.model.ResponseModel;
import com.file.service.RestoreDBservice;

@Service
public class RetoreDBServiceImpl extends AbstractMasterRepository implements RestoreDBservice {

	Logger log = LoggerFactory.getLogger(RetoreDBServiceImpl.class);

	@Value("${RESOURCE_DIR}")
	private String resourceDirPath;

	@Value("${Upload_DIR}")
	private String uploadDirPath;
	
	@Autowired
	AsyncFileProcessor asyncFileProcessor;

	public ResponseModel restoreDMS(Long startId, Long endId) {
		ResponseModel response = new ResponseModel();
		ResponseEntity<ApacheModel> dmsRequest = null;
		ResponseEntity<ApacheModel> dmsResponse = null;
		Map<String, Object> unsavedFile = new HashMap<>();
		try {
//			List<FinalDocumentSubmission> docList=repo.findDoc(1383L,"admin@allied.org.in");
			List<FinalDocumentSubmission> docList = repo.findDoc2(startId, endId);
			for (FinalDocumentSubmission doc : docList) {
				if (doc.getDocUuid() != null) {
					dmsRequest = dmsServer.getFileDMS(doc.getDocUuid());
				}
				if (dmsRequest != null) {
					ApacheModel apacheModel = (ApacheModel) dmsRequest.getBody();
					byte[] decodedBytes = Base64.getDecoder().decode(apacheModel.getBase64Data());

					// save file
					try {

						String fileName = (doc.getReferenceNo() != null && !doc.getReferenceNo().trim().equals(""))
								? doc.getReferenceNo().replace('/', '-')
								: doc.getInsurenceGenId().toString();

						String docTypeFolder = getFileType(doc.getDocName());
						Path resourceDir = Paths.get(resourceDirPath, fileName, docTypeFolder);
						Files.createDirectories(resourceDir);
						Path filePath;
						if (!doc.getDocName().contains(".")) {
							filePath = resourceDir.resolve(doc.getDocName() + "." + doc.getDocType());
						} else {
							filePath = resourceDir.resolve(doc.getDocName());
						}
						Files.write(filePath, decodedBytes);

						log.info("Respond : file saved in DMS successfully, : InsurenceGenId " + doc.getInsurenceGenId()
								+ " Class : " + this.getClass());

					} catch (IOException e) {
						e.printStackTrace();
					}
//
//					dmsResponse = dmsServer.saveDMS(decodedBytes);
//
//					ApacheModel apacheModelResponse = (ApacheModel) dmsResponse.getBody();
//
//					doc.setDocUuid(apacheModelResponse.getUuid());
//					repo.save(doc);

					if (dmsResponse != null) {
						log.info("Respond : Report saved in DMS successfully, : InsurenceGenId "
								+ doc.getInsurenceGenId() + " Class : " + this.getClass());
					}
				} else {
					unsavedFile.put(doc.getDocumentId().toString(), doc);
				}

//				 try {
//			            Thread.sleep(15000);
//			        } catch (InterruptedException e) {
//			            Thread.currentThread().interrupt(); 
//			            log.error("Thread was interrupted during sleep", e);
//			        }

			}

			File file = new File(resourceDirPath, "insurenceGeId-" + startId + "-" + endId + ".txt");

			try (BufferedWriter writer = new BufferedWriter(new FileWriter(file, true))) {
				for (Map.Entry<String, Object> entry : unsavedFile.entrySet()) {
					writer.write(entry.getKey() + " = " + entry.getValue().toString());
					writer.newLine();

				}
			} catch (IOException e) {
				e.printStackTrace();
			}

			response.setMessage("success, failed file : " + unsavedFile.size());

		} catch (Exception e) {
			e.printStackTrace();
		}

		return response;
	}

//	public ResponseModel fetchFileFromFileSystem(String referenceNo, String type) {
//		String methodName = "fetchFileFromFileSystem";
//		ResponseModel response = new ResponseModel();
//		List<FileSystemResponseModel> docList = new ArrayList<>();
//
//		try {
//			log.info("Request : Finding  All Documents By  referenceNo :  " + referenceNo + " Method Name" + methodName
//					+ " Class : " + this.getClass());
//
//			if (referenceNo != null && !referenceNo.trim().equals("")) {
//				
//				String[] parts = referenceNo.split("/");
//				
//				String companyDir = Paths.get(uploadDirPath, parts[1], parts[2]).toString();
//				
//				String folderName = referenceNo.replace('/', '-');
//				String docTypeFolder = type.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_DOCUMENT)
//						? CommonConstants.DOC_TYPE_FOLDER_DOCUMENT
//						: CommonConstants.DOC_TYPE_FOLDER_IMAGES;
//				
//				
//				Path resourceDir = Paths.get(companyDir , folderName,docTypeFolder);
//				
//				if(!Files.exists(resourceDir)) {
//					response.setMessage("No Data Found");
//					response.setHttpStatus(HttpStatus.NO_CONTENT);
//					log.info("Response : No data found By  referenceNo :  " + referenceNo + " Method Name"
//							+ methodName + " Class : " + this.getClass());
//					return response;
//				}
//				
//				
//
//				try (Stream<Path> paths = Files.list(resourceDir)) {
//					paths.filter(Files::isRegularFile).forEach(filePath -> {
//						try {
//
//							byte[] fileBytes = Files.readAllBytes(filePath);
//
//							String fileName = filePath.getFileName().toString();
//
//							String extension = "";
//							int dotIndex = fileName.lastIndexOf('.');
//							if (dotIndex > 0 && dotIndex < fileName.length() - 1) {
//								extension = fileName.substring(dotIndex + 1);
//							}
//
//							String base64 = Base64.getEncoder().encodeToString(fileBytes);
//
//							FileSystemResponseModel doc = new FileSystemResponseModel();
//							doc.setDocType(extension);
//							doc.setBase64Data(base64);
//							doc.setDocName(fileName);
//							if(docTypeFolder.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_IMAGES)) {
//								doc.setUploadType("photo");
//							}
//							else {
//								doc.setUploadType("document");
//							}
//
//							docList.add(doc);
//
//						} catch (IOException e) {
//							e.printStackTrace();
//						}
//					});
//				}
//			} else {
//				response.setMessage("No Data Found");
//				response.setHttpStatus(HttpStatus.NO_CONTENT);
//				log.info("Response : No data found By  referenceNo :  " + referenceNo + " Method Name"
//						+ methodName + " Class : " + this.getClass());
//				return response;
//			}
//
//			response.setData(docList);
//			response.setMessage("Data Ferch successfully");
//			response.setHttpStatus(HttpStatus.OK);
//
//		} catch (Exception e) {
//			log.error("Respond : An error occurred while Finding  All Documents By  referenceNo : " + referenceNo
//					+ ", error : " + e);
//			e.printStackTrace();
//			response.setMessage("error : " + e.getLocalizedMessage());
//			response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
//		}
//
//		return response;
//	}

	public ResponseModel fetchFileFromFileSystem(String referenceNo, String type, int page, int size) {
		String methodName = "fetchFileFromFileSystem";
		ResponseModel response = new ResponseModel();
		List<FileSystemResponseModel> docList = new ArrayList<>();

		try {
			if (referenceNo != null && !referenceNo.trim().isEmpty()) {
				String[] parts = referenceNo.split("/");
				String companyDir = Paths.get(uploadDirPath, parts[1], parts[2]).toString();
				String folderName = referenceNo.replace('/', '-');
//	            String docTypeFolder = type.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_DOCUMENT)
//	                    ? CommonConstants.DOC_TYPE_FOLDER_DOCUMENT
//	                    : CommonConstants.DOC_TYPE_FOLDER_IMAGES;
				String docTypeFolder = "";

				if (type.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_DOCUMENT)) {
					docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_DOCUMENT;
				} else if (type.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_IMAGES)) {
					docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_IMAGES;
				} else if (type.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_REPORT)) {
					docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_REPORT;
				} else if (type.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_AI_RESOURCES)) {
					docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_AI_RESOURCES;
				} else if (type.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_VIDEO)) {
					docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_VIDEO;
				} else {
					response.setMessage("Invalid uploadType ");
					response.setHttpStatus(HttpStatus.BAD_REQUEST);
					return response;
				}

				Path resourceDir = Paths.get(companyDir, folderName, docTypeFolder);

				if (!Files.exists(resourceDir)) {
					response.setMessage("No Data Found");
					response.setHttpStatus(HttpStatus.NO_CONTENT);
					return response;
				}

				// Convert stream to list
				List<Path> allFiles = Files.list(resourceDir).filter(Files::isRegularFile).sorted()
						.collect(Collectors.toList());

				// Apply pagination
				int fromIndex = page * size;
				int toIndex = Math.min(fromIndex + size, allFiles.size());
				if (fromIndex >= allFiles.size()) {
					response.setMessage("No More Data");
					response.setHttpStatus(HttpStatus.NO_CONTENT);
					return response;
				}

				List<Path> pagedFiles = allFiles.subList(fromIndex, toIndex);

				Map<String, String> docNameList = new HashMap<>();

				List<Object[]> docList2 = repo.findByReferenceNoAndUploadType(referenceNo,
						type.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_IMAGES) ? "photo" : type);

				docList2.forEach(obj -> docNameList.put((String) obj[0], (String) obj[1]));

//	            if(docListDB!=null && !docListDB.isEmpty()) {
//	            	for(Map<String,String> map: docListDB) {
//	            		docNameList.put(map.get("docUuid"), map.get("docName"));
//	            	}
//	            }

				for (Path filePath : pagedFiles) {
					try {
						byte[] fileBytes = Files.readAllBytes(filePath);
						String fileName = docNameList.getOrDefault(filePath.getFileName().toString(),
								filePath.getFileName().toString());
						String extension = fileName.contains(".") ? fileName.substring(fileName.lastIndexOf('.') + 1)
								: "";

						String base64 = Base64.getEncoder().encodeToString(fileBytes);

						FileSystemResponseModel doc = new FileSystemResponseModel();
						doc.setDocType(extension);
						doc.setBase64Data(base64);
						doc.setDocName(fileName);
						doc.setUploadType(
								docTypeFolder.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_IMAGES) ? "photo"
										: "document");
						docList.add(doc);

					} catch (IOException e) {
						e.printStackTrace();
					}
				}

				response.setData(docList);
				response.setMessage("Data Fetch successfully");
				response.setHttpStatus(HttpStatus.OK);
			} else {
				response.setMessage("No Data Found");
				response.setHttpStatus(HttpStatus.NO_CONTENT);
			}
		} catch (Exception e) {
			e.printStackTrace();
			response.setMessage("error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
		}
		return response;
	}

//	private String detectFileType(byte[] data) {
//		if (data == null || data.length < 4) {
//			return "bin";
//		}
//
//		// Convert first 4 bytes to hex string
//		String magic = String.format("%02X%02X%02X%02X", data[0], data[1], data[2], data[3]);
//
//		if (magic.startsWith("25504446")) {
//			return "pdf";
//		} else if (magic.startsWith("FFD8FF")) {
//			return "jpg";
//		} else if (magic.startsWith("89504E47")) {
//			return "png";
//		} else if (magic.startsWith("47494638")) {
//			return "gif";
//		} else if (magic.startsWith("504B0304")) {
//			return "zip";
//		} else if (magic.startsWith("D0CF11E0")) {
//			return "doc";
//		} else {
//			return "bin";
//		}
//	}

	public String getFileType(String fileName) {
		if (fileName == null || fileName.equalsIgnoreCase("")) {
			return "Invalid file";
		}
		int dotIndex = fileName.lastIndexOf(".");
		if (dotIndex == -1) {
			return "Unknown";
		}
		String extension = fileName.substring(dotIndex);

		if (CommonConstants.imageExtensions.contains(extension)) {
			return CommonConstants.DOC_TYPE_FOLDER_IMAGES;
		} else if (CommonConstants.documentExtensions.contains(extension)) {
			return CommonConstants.DOC_TYPE_FOLDER_DOCUMENT;
		} else {
			return "Unknown";
		}

	}

	public ApacheModel uploadFile(MultipartFile file, String referenceNo, String uploadType) {
		String methodName = "uploadFile";
		ApacheModel response = new ApacheModel();

		try {
			log.info("Request : upload file By  referenceNo :  " + referenceNo + " Method Name" + methodName
					+ " Class : " + this.getClass());

			if (referenceNo != null && !referenceNo.trim().equals("")) {

				String[] parts = referenceNo.split("/");

				String companyDir = Paths.get(uploadDirPath, parts[1], parts[2]).toString();

				String folderName = referenceNo.replace('/', '-');
				String originalFilename = file.getOriginalFilename();
				String docTypeFolder = "";
				uploadType = uploadType.trim();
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
					response.setMessage("Invalid uploadType ");
					response.setHttpStatus(HttpStatus.BAD_REQUEST);
					return response;
				}

				Path resourceDir = Paths.get(companyDir, folderName, docTypeFolder);

				if (!Files.exists(resourceDir)) {
					Files.createDirectories(resourceDir);
				}
				int dotIndex = originalFilename.lastIndexOf(".");
				if (dotIndex == -1) {
					response.setMessage("invalid file type");
					return response;
				}
				String extension = originalFilename.substring(dotIndex);

				String fileName = UUID.randomUUID().toString() + extension;

				File destFile = resourceDir.resolve(fileName).toFile();
				try (InputStream inputStream = file.getInputStream()) {
					Files.copy(inputStream, destFile.toPath(), StandardCopyOption.REPLACE_EXISTING);
				}

				response.setUuid(fileName);
				response.setFileName(originalFilename);
				response.setMessage("Success");

			} else {
				log.info("Request : Invalid  referenceNo :  " + referenceNo + " Method Name" + methodName + " Class : "
						+ this.getClass());
				response.setMessage("Invalid  referenceNo");
				return response;
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while uploading file By  referenceNo : " + referenceNo + ", error : "
					+ e);
			e.printStackTrace();
			response.setMessage("error : " + e.getLocalizedMessage());

		}

		return response;
	}

	public ResponseModel getFileByReferenceNoAndUid(String uuid, String referenceNo, String uploadType) {
		String methodName = "getFileByReferenceNoAndUid";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : get file By  referenceNo :  " + referenceNo + " Method Name" + methodName + " Class : "
					+ this.getClass());

			if (referenceNo != null && !referenceNo.trim().equals("")) {

				String[] parts = referenceNo.split("/");

				String companyDir = Paths.get(uploadDirPath, parts[1], parts[2]).toString();

				String folderName = referenceNo.replace('/', '-');
				String docTypeFolder = "";
				uploadType = uploadType.trim();
//					if(uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_DOCUMENT)) {
//						docTypeFolder=CommonConstants.DOC_TYPE_FOLDER_DOCUMENT;
//					}
//					else if(uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_IMAGES)) {
//						docTypeFolder=CommonConstants.DOC_TYPE_FOLDER_IMAGES;
//					}
//					else if(uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_REPORT)) {
//						docTypeFolder=CommonConstants.DOC_TYPE_FOLDER_REPORT;
//					}
//					else if(uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_AI_RESOURCES)) {
//						docTypeFolder=CommonConstants.DOC_TYPE_FOLDER_AI_RESOURCES;
//					}
//					else {
//					     response.setMessage("Invalid uploadType ");
//					     response.setHttpStatus(HttpStatus.BAD_REQUEST);
//					     return response;
//					}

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
					response.setMessage("Invalid uploadType ");
					response.setHttpStatus(HttpStatus.BAD_REQUEST);
					return response;
				}

				Map<String, String> docName = repo.findByReferenceNoAnDocUuid(referenceNo, uuid);

				Path resourceDir = Paths.get(companyDir, folderName, docTypeFolder, uuid);
				// Files uploaded directly through /restore/uploadFile (for example live
				// verification photos and recordings) have no final_document_submission row.
				String fileName = (docName != null && docName.get("docName") != null) ? docName.get("docName")
						: uuid;
				if (Files.exists(resourceDir)) {

					byte[] fileBytes = Files.readAllBytes(resourceDir);

					String base64 = Base64.getEncoder().encodeToString(fileBytes);

					int dotIndex = uuid.lastIndexOf(".");
					if (dotIndex == -1) {
						response.setMessage("invalid file type");
						return response;
					}
					String extension = uuid.substring(dotIndex);

					FileSystemResponseModel doc = new FileSystemResponseModel();
					doc.setDocType(extension);
					doc.setBase64Data(base64);
					doc.setDocName(fileName);
					if (docTypeFolder.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_IMAGES)) {
						doc.setUploadType("photo");
					} else {
						doc.setUploadType("document");
					}

					response.setData(doc);
					response.setMessage("Data fetch successfully");
					response.setHttpStatus(HttpStatus.OK);
					log.info("Response : Data fetch successfully By  referenceNo :  " + referenceNo + " Method Name" + methodName
							+ " Class : " + this.getClass());

				} else {
					response.setMessage("No Data Found");
					response.setHttpStatus(HttpStatus.NO_CONTENT);
					log.info("Response : No data found By  referenceNo :  " + referenceNo + " Method Name" + methodName
							+ " Class : " + this.getClass());
					return response;
				}

			} else {
				log.info("Request : Invalid  referenceNo :  " + referenceNo + " Method Name" + methodName + " Class : "
						+ this.getClass());
				response.setMessage("Invalid  referenceNo");
				return response;
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while uploading file By  referenceNo : " + referenceNo + ", error : "
					+ e);
			e.printStackTrace();
			response.setMessage("error : " + e.getLocalizedMessage());

		}

		return response;
	}

	public ApacheModel uploadFileByRegAbbreviation(MultipartFile file, String regAbbreviation, String uploadType) {
		String methodName = "uploadFileByRegAbbreviation";
		ApacheModel response = new ApacheModel();

		try {
			log.info("Request : upload file By  regAbbreviation :  " + regAbbreviation + ", uploadType : " + uploadType
					+ " Method Name " + methodName + " Class : " + this.getClass());

			if (regAbbreviation != null && !regAbbreviation.trim().equals("")) {

//					String[] parts = regAbbreviation.split("/");
//					
//					String companyDir = Paths.get(uploadDirPath, parts[1], parts[2]).toString();

				String folderName = regAbbreviation;
				String originalFilename = file.getOriginalFilename();
				String docTypeFolder = "";
				uploadType = uploadType.trim();
				if (uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_LOGO)) {
					docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_LOGO;
				} else if (uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_SIGN)) {
					docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_SIGN;
				} else {
					response.setMessage("Invalid uploadType ");
					response.setHttpStatus(HttpStatus.BAD_REQUEST);
					return response;
				}

				Path resourceDir = Paths.get(uploadDirPath, folderName, docTypeFolder);

				if (!Files.exists(resourceDir)) {
					Files.createDirectories(resourceDir);
				}
				int dotIndex = originalFilename.lastIndexOf(".");
				if (dotIndex == -1) {
					response.setMessage("invalid file type");
					return response;
				}
				String extension = originalFilename.substring(dotIndex);

				String fileName = UUID.randomUUID().toString() + extension;

				File destFile = resourceDir.resolve(fileName).toFile();
				try (InputStream inputStream = file.getInputStream()) {
					Files.copy(inputStream, destFile.toPath(), StandardCopyOption.REPLACE_EXISTING);
				}

				response.setUuid(fileName);
				response.setFileName(originalFilename);
				response.setMessage("Success");
				log.info("Response : Data uploaded successfully By  regAbbreviation :  " + regAbbreviation
						+ " Method Name" + methodName + " Class : " + this.getClass());

			} else {
				log.info("Request : Invalid  regAbbreviation :  " + regAbbreviation + ", uploadType : " + uploadType
						+ " Method Name" + methodName + " Class : " + this.getClass());
				response.setMessage("Invalid  referenceNo");
				return response;
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while uploading file By  regAbbreviation : " + regAbbreviation
					+ ", uploadType : " + uploadType + ", error : " + e);
			e.printStackTrace();
			response.setMessage("error : " + e.getLocalizedMessage());

		}

		return response;
	}

	public ApacheModel getFileByRegAbbreviationAndUid(String uuid, String regAbbreviation, String uploadType) {
		String methodName = "getFileByRegAbbreviationAndUid";
		ApacheModel response = new ApacheModel();

		try {
			log.info("Request : get file By  regAbbreviation :  " + regAbbreviation + ", uploadType : " + uploadType
					+ " Method Name " + methodName + " Class : " + this.getClass());

			if (regAbbreviation != null && !regAbbreviation.trim().equals("")) {

//					String[] parts = regAbbreviation.split("/");
//					
//					String companyDir = Paths.get(uploadDirPath, parts[1], parts[2]).toString();

				String folderName = regAbbreviation.trim();
				String docTypeFolder = "";
				uploadType = uploadType.trim();
				if (uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_LOGO)) {
					docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_LOGO;
				} else if (uploadType.equalsIgnoreCase(CommonConstants.DOC_TYPE_FOLDER_SIGN)) {
					docTypeFolder = CommonConstants.DOC_TYPE_FOLDER_SIGN;
				} else {
					response.setMessage("Invalid uploadType ");
					response.setHttpStatus(HttpStatus.BAD_REQUEST);
					return response;
				}

				Path resourceDir = Paths.get(uploadDirPath, folderName, docTypeFolder, uuid);

				if (Files.exists(resourceDir)) {

					byte[] fileBytes = Files.readAllBytes(resourceDir);

					String base64 = Base64.getEncoder().encodeToString(fileBytes);

					int dotIndex = uuid.lastIndexOf(".");
					if (dotIndex == -1) {
						response.setMessage("invalid file type");
						return response;
					}

					response.setBase64Data(base64);
					response.setFileName(uuid);
					response.setUuid(uuid);
					response.setBase64Data(base64);

					response.setMessage("Data fetch successfully");
					response.setHttpStatus(HttpStatus.OK);
					log.info("Response : Data fetch successfully By  regAbbreviation :  " + regAbbreviation
							+ " Method Name" + methodName + " Class : " + this.getClass());

				} else {
					response.setMessage("No Data Found");
					response.setHttpStatus(HttpStatus.NO_CONTENT);
					log.info("Response : No data found By  regAbbreviation :  " + regAbbreviation + ", uploadType : "
							+ uploadType + " Method Name" + methodName + " Class : " + this.getClass());
					return response;
				}

			} else {
				log.info("Request : Invalid  regAbbreviation :  " + regAbbreviation + ", uploadType : " + uploadType
						+ " Method Name" + methodName + " Class : " + this.getClass());
				response.setMessage("Invalid  referenceNo");
				return response;
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching file By  regAbbreviation : " + regAbbreviation
					+ ", uploadType : " + uploadType + ", error : " + e);
			e.printStackTrace();
			response.setMessage("error : " + e.getLocalizedMessage());

		}

		return response;
	}

	public ResponseModel restorePendingDMS(List<String> documentId) {
		ResponseModel response = new ResponseModel();
		ResponseEntity<ApacheModel> dmsRequest = null;
		ResponseEntity<ApacheModel> dmsResponse = null;
		Map<String, Object> unsavedFile = new HashMap<>();
		try {
//				List<FinalDocumentSubmission> docList=repo.findDoc(1383L,"admin@allied.org.in");
			List<FinalDocumentSubmission> docList = repo.findDoc3(documentId);
			Long lastRequestDocId = 0L;
			for (FinalDocumentSubmission doc : docList) {
				lastRequestDocId = doc.getDocumentId();
				if (doc.getDocUuid() != null) {
					dmsRequest = dmsServer.getFileDMS(doc.getDocUuid());
				}
				if (dmsRequest != null) {
					ApacheModel apacheModel = (ApacheModel) dmsRequest.getBody();
					byte[] decodedBytes = Base64.getDecoder().decode(apacheModel.getBase64Data());

					// save file
					try {

						String fileName = (doc.getReferenceNo() != null && !doc.getReferenceNo().trim().equals(""))
								? doc.getReferenceNo().replace('/', '-')
								: doc.getInsurenceGenId().toString();

						String docTypeFolder = getFileType(doc.getDocName());
						Path resourceDir = Paths.get(resourceDirPath, fileName, docTypeFolder);
						Files.createDirectories(resourceDir);
						Path filePath;
						if (!doc.getDocName().contains(".")) {
							filePath = resourceDir.resolve(doc.getDocName() + "." + doc.getDocType());
						} else {
							filePath = resourceDir.resolve(doc.getDocName());
						}
						Files.write(filePath, decodedBytes);

						log.info("Respond : file saved in DMS successfully, : InsurenceGenId " + doc.getInsurenceGenId()
								+ " Class : " + this.getClass());

					} catch (IOException e) {
						e.printStackTrace();
					}
					//
//						dmsResponse = dmsServer.saveDMS(decodedBytes);
					//
//						ApacheModel apacheModelResponse = (ApacheModel) dmsResponse.getBody();
					//
//						doc.setDocUuid(apacheModelResponse.getUuid());
//						repo.save(doc);

					if (dmsResponse != null) {
						log.info("Respond : Report saved in DMS successfully, : InsurenceGenId "
								+ doc.getInsurenceGenId() + " Class : " + this.getClass());
					}
				} else {
					unsavedFile.put(doc.getDocumentId().toString(), doc);
				}

//					 try {
//				            Thread.sleep(15000);
//				        } catch (InterruptedException e) {
//				            Thread.currentThread().interrupt(); 
//				            log.error("Thread was interrupted during sleep", e);
//				        }

			}

			File file = new File(resourceDirPath, "failedFile-lastRequestDocId" + lastRequestDocId + ".txt");

			try (BufferedWriter writer = new BufferedWriter(new FileWriter(file, true))) {
				for (Map.Entry<String, Object> entry : unsavedFile.entrySet()) {
					writer.write(entry.getKey() + " = " + entry.getValue().toString());
					writer.newLine();

				}
			} catch (IOException e) {
				e.printStackTrace();
			}

			response.setMessage("success, failed file : " + unsavedFile.size());

		} catch (Exception e) {
			e.printStackTrace();
		}

		return response;
	}

	@Override
	@Transactional
	public ResponseModel uploadsMultipleFile(AsyncFileSaveModel asyncFileSaveModel) {
		ResponseModel response = new ResponseModel();
		String methodName = "uploadsMultipleFile";
		try {
			log.info("Request : files request saving in DB and append in queue , : InsurenceGenId "
					+ asyncFileSaveModel.getInsurenceGenId() + " Method Name " + methodName + " Class : "
					+ this.getClass());

			ObjectMapper mapper = new ObjectMapper();
			String json = mapper.writeValueAsString(asyncFileSaveModel);
			byte[] compressedJson = compress(json);

			AsyncFileDetails asyncFileDetails = new AsyncFileDetails();
			asyncFileDetails.setCompressedJson(compressedJson);
			asyncFileDetails.setInsurenceGenId(asyncFileSaveModel.getInsurenceGenId());
			asyncFileDetails.setReferenceNo(asyncFileSaveModel.getReferenceNo());
			asyncFileDetails.setStatus(CommonConstants.ASYNC_STATUS_PENDING);
			asyncFileDetails.setCreatedBy(asyncFileSaveModel.getCreatedBy());
           
			AsyncFileDetails savedAsyncFileDetails = asyncFileDetailsRepo.saveAndFlush(asyncFileDetails);
			asyncFileSaveModel.setAsyncFileGenId(savedAsyncFileDetails.getAsyncFileGenId());
			
			log.info("Compressed JSON size before save: {}",
			        compressedJson != null ? asyncFileDetails.getCompressedJson().length : 0);

			log.info("Reposnse : files saving in Accepted , : InsurenceGenId " + asyncFileSaveModel.getInsurenceGenId()
					+ ", AsyncFileGenId : " + savedAsyncFileDetails.getAsyncFileGenId() + " Method Name " + methodName
					+ " Class : " + this.getClass());

			response.setMessage(
					"files saving in Accepted -- AsyncFileGenId : " + savedAsyncFileDetails.getAsyncFileGenId());
			response.setHttpStatus(HttpStatus.OK);

			asyncFileProcessor.uploadsAsyncMultipleFile(asyncFileSaveModel);
			
			log.info("Reposnse : files request appended in queue successfully, : InsurenceGenId "
					+ asyncFileSaveModel.getInsurenceGenId() + ", AsyncFileGenId : "
					+ savedAsyncFileDetails.getAsyncFileGenId() + " Method Name " + methodName + " Class : "
					+ this.getClass());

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

	public static byte[] compress(String data) {
		try (ByteArrayOutputStream bos = new ByteArrayOutputStream();
				GZIPOutputStream gzip = new GZIPOutputStream(bos)) {
			gzip.write(data.getBytes(StandardCharsets.UTF_8));
			gzip.finish();
			return bos.toByteArray();
		} catch (IOException e) {
			throw new RuntimeException("JSON compression failed", e);
		}
	}

	@Override
	public ResponseModel deleteFileByReferenceNoAndUid(String uuid, String referenceNo, String uploadType) {
		String methodName = "deleteFileByReferenceNoAndUid";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : delete file By  referenceNo :  " + referenceNo + " Method Name" + methodName + " Class : "
					+ this.getClass());

			if (referenceNo != null && !referenceNo.trim().equals("")) {

				String[] parts = referenceNo.split("/");

				String companyDir = Paths.get(uploadDirPath, parts[1], parts[2]).toString();

				String folderName = referenceNo.replace('/', '-');
				String docTypeFolder = "";
				uploadType = uploadType.trim();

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
					response.setMessage("Invalid uploadType ");
					response.setHttpStatus(HttpStatus.BAD_REQUEST);
					return response;
				}

//				Map<String, String> docName = repo.findByReferenceNoAnDocUuid(referenceNo, uuid);

				Path resourceDir = Paths.get(companyDir, folderName, docTypeFolder, uuid);
//				String fileName = docName.getOrDefault("docName", uuid);
				if (Files.exists(resourceDir)) {
                    
					//delete file 
				    Files.deleteIfExists(resourceDir);
				    
				    
				    FinalDocumentSubmission fileDoc=repo.findByReferenceNoAnUuid(referenceNo,uuid);
				    
				    if(fileDoc!=null) {
				    	fileDoc.setIsDeleted(true);
				    	repo.save(fileDoc);
				    }

				    response.setMessage("file deleted successfully");
				    response.setHttpStatus(HttpStatus.OK);

				    log.info("Response : file deleted successfully By referenceNo : " 
				            + referenceNo + " Method Name " + methodName
				            + " Class : " + this.getClass());

					response.setMessage("success");
					response.setHttpStatus(HttpStatus.OK);
					log.info("Response : file deleted successfully By  referenceNo :  " + referenceNo + " Method Name" + methodName
							+ " Class : " + this.getClass());

				} else {
					response.setMessage("failed");
					response.setHttpStatus(HttpStatus.NO_CONTENT);
					log.info("Response : No data found By  referenceNo :  " + referenceNo + " Method Name" + methodName
							+ " Class : " + this.getClass());
					return response;
				}

			} else {
				log.info("Request : Invalid  referenceNo :  " + referenceNo + " Method Name" + methodName + " Class : "
						+ this.getClass());
				response.setMessage("Invalid  referenceNo");
				return response;
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while uploading file By  referenceNo : " + referenceNo + ", error : "
					+ e);
			e.printStackTrace();
			response.setMessage("failed");

		}

		return response;
	}

	




}

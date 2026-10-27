package com.insuretech.survey.helper;

import java.util.Collections;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import com.insuretech.survey.config.FileSystemService;
import com.insuretech.survey.model.ApacheModel;
import com.insuretech.survey.model.ResponseModel;

@Component
public class FileSystem {

	Logger log = LoggerFactory.getLogger(FileSystem.class);

	@Autowired
	RestTemplate restTemplate;

	@Value("${FILESYETEM_SAVE_BY_REFRENCE_NO_URL}")
	private String fileSaveUrl;
	
	@Value("${FILESYETEM_GET_BY_UUID_AND_REGABB_URL}")
	private String filegetByUuidAndRegAbbUrl;
	
	@Value("${FILESYETEM_GET_BY_UUID_AND_REFF_URL}")
	private String filegetByUuidAndReffUrl;
	
	@Value("${DMS_GET_UR}")
	private String dmsGetUrl;
	
	@Autowired
	FileSystemService fileSystemService;
	

	public ResponseEntity<ApacheModel> saveDMS(byte[] file,String referenceNo,String uploadType) {
		String methodName = "saveDMS";
		log.info("Request : saving file in DMS " + " Method Name" + methodName + " Class : " + this.getClass());

		if (file == null || file.length == 0) {
			log.info("Respond : file is corrupted " + " Method Name" + methodName + " Class : " + this.getClass());
			return null;
		}
		try {
			 // Wrap byte[] into a resource
	        ByteArrayResource fileAsResource = new ByteArrayResource(file) {
	            @Override
	            public String getFilename() {
	                return "report.pdf";  // Important: must provide a filename
	            }
	        };

	        // Prepare multipart body
	        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
	        body.add("file", fileAsResource); // 'file' must match the server-side parameter name
	        body.add("referenceNo", referenceNo);
	        body.add("uploadType", uploadType);
	        
	        // Prepare headers
	        HttpHeaders headers = new HttpHeaders();
	        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

	        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
			ResponseEntity<ApacheModel> response = restTemplate.postForEntity(fileSaveUrl, requestEntity, ApacheModel.class);

			log.info("Respond : file saved in DMS successfully " + " Method Name" + methodName + " Class : "
					+ this.getClass());
			return response;

		} catch (Exception e) {
			log.error("Respond : error occured while saving file in DMS" + " Method Name" + methodName + " Class : "
					+ this.getClass()+ " "+e.getMessage());
		}
		return null;
	}
	
	public ResponseEntity<ApacheModel> getFileDMS(String docUUId,String regAbbreviation,String uploadType){
		String methodName = "getFileDMS";
		if(docUUId==null || docUUId.trim().equals("")) {
			log.info("Respond : Invalid UUID " + " Method Name" + methodName + " Class : " + this.getClass());
			return null;
		}
		try {
			log.info("Request : get file from DMS " + " Method Name" + methodName + " Class : " + this.getClass());
			 
//			 HttpHeaders headers = new HttpHeaders();
//			 headers.setContentType(MediaType.APPLICATION_JSON);
			 
			 UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(filegetByUuidAndRegAbbUrl)
				        .queryParam("uuid", docUUId)
				        .queryParam("regAbbreviation", regAbbreviation)
				        .queryParam("uploadType", uploadType);

				HttpHeaders headers = new HttpHeaders();
				HttpEntity<Void> requestEntity = new HttpEntity<>(headers);

				ResponseEntity<ApacheModel> response = restTemplate.exchange(
				        builder.toUriString(),
				        HttpMethod.GET,
				        requestEntity,
				        ApacheModel.class
				);

			 log.info("Respond : file fetched in DMS successfully " + " Method Name" + methodName + " Class : "
						+ this.getClass());
				return response;

			} catch (Exception e) {
				log.error("Respond : error occured while fetching file from DMS" + " Method Name" + methodName + " Class : "
						+ this.getClass()+ " "+e.getMessage());
			}
			return null;
	}
	
	  @Async
	  public void deleteFileByReferenceNoAndUid(String uuid, String referenceNo, String uploadType) {
		  String methodName = "deleteFileByReferenceNoAndUid";
			ResponseModel response = new ResponseModel();
			try {
				log.info("Request : delete file By  referenceNo :  " + referenceNo + " Method Name" + methodName + " Class : "
						+ this.getClass());
				
				if(uuid ==null || uuid.isBlank() || referenceNo ==null || referenceNo.isBlank() || uploadType ==null || uploadType.isBlank()) {
					log.info("Response : Invalid parameter " + " Method Name" + methodName + " Class : "
							+ this.getClass());
				}else {
					response=fileSystemService.deleteFileByReferenceNoAndUid(uuid, referenceNo, uploadType);
					if(response!=null && response.getHttpStatus().equals(response.getHttpStatus()) && response.getMessage().equals("success")) {
						log.info("Response : file delete successfully By  referenceNo :  " + referenceNo + " Method Name" + methodName + " Class : "
								+ this.getClass());
					}
				}

			} catch (Exception e) {
				log.error("Response : error occured while deleting file By  referenceNo :  " + referenceNo + " Method Name" + methodName
						+ " Class : " + this.getClass());
				e.printStackTrace();
			}
	  }
	  
	  public ResponseEntity<ResponseModel> getFileByUuidAndReffDMS(
		        String docUUId,
		        String referenceNo,
		        String uploadType) {

		    String methodName = "getFileByUuidAndReffDMS";

		    if (docUUId == null || docUUId.trim().isEmpty()) {
		        log.info("Invalid UUID. Method: {}, Class: {}",
		                methodName, this.getClass().getSimpleName());
		        return ResponseEntity.badRequest().build();
		    }

		    try {
		        log.info("Request: Fetching file from DMS. Method: {}, Class: {}",
		                methodName, this.getClass().getSimpleName());

		       
		        String url = UriComponentsBuilder.fromHttpUrl(filegetByUuidAndReffUrl)
		                .queryParam("uuid", docUUId)
		                .queryParam("referenceNo", referenceNo)
		                .queryParam("uploadType", uploadType)
		                .build(true)  
		                .toUriString();

		        log.info("Final URL: {}", url);

		       
		        HttpHeaders headers = new HttpHeaders();
		        headers.setAccept(Collections.singletonList(MediaType.APPLICATION_JSON));

		        HttpEntity<Void> requestEntity = new HttpEntity<>(headers);

		        
		        ResponseEntity<ResponseModel> response = restTemplate.exchange(
		                url,
		                HttpMethod.GET,
		                requestEntity,
		                ResponseModel.class
		        );

		        log.info("Response received successfully from DMS. Status: {}",
		                response.getStatusCode());

		        return response;

		    } catch (Exception e) {
		        log.error("Error while fetching file from DMS. Method: {}, Class: {}, Error: {}",
		                methodName, this.getClass().getSimpleName(), e.getMessage(), e);

		        throw new RuntimeException(
		                "Exception occurred while fetching file from DMS: " + e.getMessage(), e
		        );
		    }
		}
	  
	  public ResponseEntity<ApacheModel> saveDMS(byte[] file, String referenceNo, String uploadType, String fileExt) {
	      String methodName = "saveDMS";
	      log.info("Request : saving file in DMS " + " Method Name" + methodName + " Class : " + this.getClass());

	      if (file == null || file.length == 0) {
	          log.info("Respond : file is corrupted " + " Method Name" + methodName + " Class : " + this.getClass());
	          return null;
	      }
	      try {
	          final String ext = (fileExt == null || fileExt.isBlank()) ? "pdf" : fileExt.trim().toLowerCase();
	          final String fileName = "report." + ext;

	          ByteArrayResource fileAsResource = new ByteArrayResource(file) {
	              @Override
	              public String getFilename() {
	                  return fileName; // extension se hi content-type decide hota hai
	              }
	          };

	          MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
	          body.add("file", fileAsResource);
	          body.add("referenceNo", referenceNo);
	          body.add("uploadType", uploadType);

	          HttpHeaders headers = new HttpHeaders();
	          headers.setContentType(MediaType.MULTIPART_FORM_DATA);

	          HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
	          ResponseEntity<ApacheModel> response = restTemplate.postForEntity(fileSaveUrl, requestEntity, ApacheModel.class);

	          log.info("Respond : file saved in DMS successfully " + " Method Name" + methodName + " Class : "
	                  + this.getClass());
	          return response;

	      } catch (Exception e) {
	          log.error("Respond : error occured while saving file in DMS" + " Method Name" + methodName + " Class : "
	                  + this.getClass() + " " + e.getMessage());
	      }
	      return null;
	  }
	  
}

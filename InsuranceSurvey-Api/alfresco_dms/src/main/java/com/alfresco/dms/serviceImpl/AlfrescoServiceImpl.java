package com.alfresco.dms.serviceImpl;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Base64;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.apache.http.client.methods.HttpPost;
import org.apache.http.entity.StringEntity;
import org.apache.http.impl.client.CloseableHttpClient;
import org.apache.http.impl.client.HttpClients;
import org.apache.http.util.EntityUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.converter.FormHttpMessageConverter;
import org.springframework.http.converter.HttpMessageConverter;

import com.alfresco.dms.model.AlfrescoModel;
import com.alfresco.dms.service.AlfrescoService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.extern.slf4j.Slf4j;
import org.springframework.mock.web.MockMultipartFile;


@Service
@Slf4j
public class AlfrescoServiceImpl implements AlfrescoService{
	
	//DYNAMICALLY CHANEGED FOR NEW ALFRESCO INSTALLATION
	//ROOT NODE_ID => 56684e4d-240b-4150-a84e-4d240b6150da
	//SHARED NODE_ID => b4c8f3ec-394e-434a-88f3-ec394e734ae0
	//DMS NODE_ID => ca41a2e8-acaf-43fd-81a2-e8acaf93fdd1

    @Value("${alfresco.api.base-url}")
    private String alfrescoBaseUrl;

    @Value("${alfresco.api.username}")
    private String username;

    @Value("${alfresco.api.password}")
    private String password;
    
    @Value("${alfresco.api.dmsNodeId}")
    private String dmsNodeId;

    private final ObjectMapper objectMapper = new ObjectMapper();
    
    
    @Override
    public AlfrescoModel uploadDocument(MultipartFile file) throws Exception {
    	AlfrescoModel alfrescoModel = new AlfrescoModel();
    	String methodName ="uploadDocument";
    	try {
    		
        	
        	log.info("Going to upload Document Using method"+methodName);
        	
        	
        	// Encode the file to Base64
        	 String encodedFile = encodeFileToBase64(file);

        	    // Decode the Base64 string back to a byte array
        	    byte[] decodedFile = Base64.getDecoder().decode(encodedFile);

        	
        	
            // Prepare the headers with BasicAuth for Alfresco API call
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);
            headers.setBasicAuth(username, password);  // Ensure the correct credentials
            
//            String fileName = generateFileNameWithDateTime(file.getOriginalFilename());
            String fileName = file.getOriginalFilename();
            String newFolderName = generateCurrentDateTime();
            
            String newFolderNodeId = createFolder(newFolderName);
            
         
//            // Prepare a MultiValueMap for the file parameter
            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
//            body.add("filedata", file.getResource());
            body.add("filedata", new ByteArrayResource(decodedFile) {
                @Override
                public String getFilename() {
                    return file.getOriginalFilename();  // Return the original filename
                }
            });
            body.add("name", fileName);
    //
//            // Prepare the request entity with the file and headers
            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
            


            // The URL for Alfresco upload endpoint
            String uploadUrl = alfrescoBaseUrl + newFolderNodeId + "/children";

            // Set up the RestTemplate with the FormHttpMessageConverter
            RestTemplate restTemplate = new RestTemplate();
            HttpMessageConverter<?> formHttpMessageConverter = new FormHttpMessageConverter();
            restTemplate.getMessageConverters().add(formHttpMessageConverter);

            // Send the request to Alfresco API
            ResponseEntity<String> response = restTemplate.exchange(uploadUrl, HttpMethod.POST, requestEntity, String.class);

            if (response.getStatusCode().is2xxSuccessful()) {
            	 // Parse the response body using JsonNode to extract the UUID
                JsonNode responseBody = objectMapper.readTree(response.getBody());
                String documentUuid = responseBody.path("entry").path("id").asText();
                alfrescoModel.setDocUUID(documentUuid);
                alfrescoModel.setDocName(fileName);
                if (!documentUuid.isEmpty()) {
                    return alfrescoModel;
                } else {
                    throw new Exception("UUID not found in response.");
                }
            } else {
                throw new Exception("Failed to upload document: " + response.getStatusCode());
            }
		} catch (Exception e) {
//			log.error("Error Occoured During uploading the document Using method"+methodName);
		}
    	
    	 return alfrescoModel;
    	
    }
    
 // Method to get document by UUID and return Base64 encoded content
    @Override
    public AlfrescoModel getDocumentBase64(String documentUuid) throws Exception {
    	String methodName="getDocumentBase64";
    	log.info("Going to upload Document Using method"+methodName);
    	
    	AlfrescoModel alfrescoModel = new AlfrescoModel();
    	
    	try {
			
    		// Prepare the headers with BasicAuth for Alfresco API call
            HttpHeaders headers = new HttpHeaders();
            headers.setBasicAuth(username, password);

            // The URL for Alfresco document download endpoint
            String downloadUrl = alfrescoBaseUrl + documentUuid + "/content";

            // Set up the RestTemplate
            RestTemplate restTemplate = new RestTemplate();

            // Send the request to Alfresco API
            ResponseEntity<byte[]> response = restTemplate.exchange(downloadUrl, HttpMethod.GET, new HttpEntity<>(headers), byte[].class);
            
            HttpHeaders getHeaders = response.getHeaders();
            
            String contentDisposition = getHeaders.getFirst(HttpHeaders.CONTENT_DISPOSITION);
            String filename = extractFilename(contentDisposition);
            
            if (response.getStatusCode().is2xxSuccessful()) {
                // Convert the byte array to Base64 string
                String base64File = Base64.getEncoder().encodeToString(response.getBody());
                alfrescoModel.setDocByteStream(base64File);
                alfrescoModel.setFileName(filename);
                
                return alfrescoModel;
            } else {
                throw new Exception("Failed to retrieve document: " + response.getStatusCode());
            }
		} catch (Exception e) {
			// TODO: handle exception
		}
    	return alfrescoModel;
        
    }
    
    
 // Helper method to encode the file to Base64
    private String encodeFileToBase64(MultipartFile file) throws IOException {
        byte[] fileBytes = file.getBytes();
        return Base64.getEncoder().encodeToString(fileBytes);
    }
    
    private String generateFileNameWithDateTime(String originalFileName) {
        // Extract the file extension
        String extension = originalFileName.substring(originalFileName.lastIndexOf("."));
        
        String fileName [] = originalFileName.split(extension);
        
        // Get the current date and time
        String dateTime = new java.text.SimpleDateFormat("yyyyMMddHHmmss").format(new java.util.Date());

        // Construct the new file name
        return fileName[0] + dateTime + extension;
    }
    
    private String generateCurrentDateTime() {
       
        // Get the current date and time
        String dateTime = new java.text.SimpleDateFormat("yyyyMMddHHmmss").format(new java.util.Date());

        // Construct the new file name
        return dateTime;
    }
    
    
 // Helper method to extract filename from Content-Disposition
    private String extractFilename(String contentDisposition) {
        if (contentDisposition == null) return null;

        // Regex to extract filename from Content-Disposition header
        Pattern pattern = Pattern.compile("filename\\*?=([^;]+)");
        Matcher matcher = pattern.matcher(contentDisposition);

        if (matcher.find()) {
            String filename = matcher.group(1).replaceFirst("UTF-8''", "");
            return filename.replace("\"", "").trim(); // Remove quotes and encoding prefix
        }
        return null;
    }
    
    
    @Override
    public String createFolder(String folderName) throws Exception {
    	
    	String nodeId = null;
    	
    	try {
    		 String endpoint = alfrescoBaseUrl + dmsNodeId + "/children";
    	        String payload = "{ \"name\": \"" + folderName + "\", \"nodeType\": \"cm:folder\" }";

    	        try (CloseableHttpClient client = HttpClients.createDefault()) {
    	            HttpPost post = new HttpPost(endpoint);
    	            post.setHeader("Content-Type", "application/json");
    	            post.setHeader("Authorization", "Basic " + 
    	                java.util.Base64.getEncoder().encodeToString((username + ":" + password).getBytes()));

    	            post.setEntity(new StringEntity(payload));

    	            var response = client.execute(post);
    	            var responseBody = EntityUtils.toString(response.getEntity());

    	            if (response.getStatusLine().getStatusCode() != 201) {
    	                throw new RuntimeException("Failed to create folder: " + responseBody);
    	            }

    	            // Parse response to get the nodeId
    	            ObjectMapper mapper = new ObjectMapper();
    	            JsonNode jsonResponse = mapper.readTree(responseBody);

    	            // Ensure we access the "entry" object first
    	            JsonNode entryNode = jsonResponse.get("entry");
    	            if (entryNode != null && entryNode.get("id") != null) {
    	                return entryNode.get("id").asText();
    	            } else {
    	                throw new RuntimeException("Unexpected response format: " + responseBody);
    	            }

    	        }
		} catch (Exception e) {
			// TODO: handle exception
		}
    	return nodeId;
    	
       
    }
    
    
    
    
    
    
    
    
    
    private String getFileNameByBase64(byte [] decodedBytes) {
    	
    	
    	 // Define file extension based on the decoded bytes (magic numbers)
        String fileExtension = "";

        // Check for common file signatures (magic numbers)
        if (decodedBytes.length >= 4) {
            // PNG (89 50 4E 47)
            if (decodedBytes[0] == (byte) 0x89 && decodedBytes[1] == (byte) 0x50 &&
                decodedBytes[2] == (byte) 0x4E && decodedBytes[3] == (byte) 0x47) {
                fileExtension = ".png";
            }
            // JPEG (FF D8 FF)
            else if (decodedBytes[0] == (byte) 0xFF && decodedBytes[1] == (byte) 0xD8 &&
                     decodedBytes[2] == (byte) 0xFF) {
                fileExtension = ".jpg";
            }
            // GIF (47 49 46 38)
            else if (decodedBytes[0] == (byte) 0x47 && decodedBytes[1] == (byte) 0x49 &&
                     decodedBytes[2] == (byte) 0x46 && decodedBytes[3] == (byte) 0x38) {
                fileExtension = ".gif";
            }
            // TIFF (49 49 2A 00 or 4D 4D 00 2A)
            else if ((decodedBytes[0] == (byte) 0x49 && decodedBytes[1] == (byte) 0x49 &&
                     decodedBytes[2] == (byte) 0x2A && decodedBytes[3] == (byte) 0x00) ||
                     (decodedBytes[0] == (byte) 0x4D && decodedBytes[1] == (byte) 0x4D &&
                     decodedBytes[2] == (byte) 0x00 && decodedBytes[3] == (byte) 0x2A)) {
                fileExtension = ".tiff";
            }
            // PDF (25 50 44 46)
            else if (decodedBytes[0] == (byte) 0x25 && decodedBytes[1] == (byte) 0x50 &&
                     decodedBytes[2] == (byte) 0x44 && decodedBytes[3] == (byte) 0x46) {
                fileExtension = ".pdf";
            }
            // BMP (42 4D)
            else if (decodedBytes[0] == (byte) 0x42 && decodedBytes[1] == (byte) 0x4D) {
                fileExtension = ".bmp";
            }
            // WebP (52 49 46 46)
            else if (decodedBytes[0] == (byte) 0x52 && decodedBytes[1] == (byte) 0x49 &&
                     decodedBytes[2] == (byte) 0x46 && decodedBytes[3] == (byte) 0x46) {
                fileExtension = ".webp";
            }
            // SVG (3C 3F 78 6D 6C)
            else if (decodedBytes[0] == (byte) 0x3C && decodedBytes[1] == (byte) 0x3F &&
                     decodedBytes[2] == (byte) 0x78 && decodedBytes[3] == (byte) 0x6D) {
                fileExtension = ".svg";
            }
            // MP4 (00 00 00 18 66 74 79 70)
            else if (decodedBytes[0] == (byte) 0x00 && decodedBytes[1] == (byte) 0x00 &&
                     decodedBytes[2] == (byte) 0x00 && decodedBytes[3] == (byte) 0x18 &&
                     decodedBytes[4] == (byte) 0x66 && decodedBytes[5] == (byte) 0x74 &&
                     decodedBytes[6] == (byte) 0x79 && decodedBytes[7] == (byte) 0x70) {
                fileExtension = ".mp4";
            }
            // ZIP (50 4B 03 04)
            else if (decodedBytes[0] == (byte) 0x50 && decodedBytes[1] == (byte) 0x4B &&
                     decodedBytes[2] == (byte) 0x03 && decodedBytes[3] == (byte) 0x04) {
                fileExtension = ".zip";
            }
            // DOCX (50 4B 03 04)
            else if (decodedBytes[0] == (byte) 0x50 && decodedBytes[1] == (byte) 0x4B &&
                     decodedBytes[2] == (byte) 0x03 && decodedBytes[3] == (byte) 0x04) {
                fileExtension = ".docx"; // DOCX uses the same signature as ZIP
            }
        }
        
        return fileExtension;
    }

    @Override
    public AlfrescoModel uploadDocument(AlfrescoModel model) throws Exception {
    	AlfrescoModel alfrescoModel = new AlfrescoModel();
    	String methodName ="uploadDocument";
    	try {
    		
        	
        	log.info("Going to upload Document Using method"+methodName);
        	
        	
        	// Encode the file to Base64
        	 String encodedFile = model.getBase64File();

        	    // Decode the Base64 string back to a byte array
        	    byte[] decodedFile = Base64.getDecoder().decode(encodedFile);

        	
        	
            // Prepare the headers with BasicAuth for Alfresco API call
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);
            headers.setBasicAuth(username, password);  // Ensure the correct credentials
            
//            String fileName = generateFileNameWithDateTime(file.getOriginalFilename());
            String fileName = model.getFileName();
            String newFolderName = generateCurrentDateTime();
            
            String newFolderNodeId = createFolder(newFolderName);
            
         
//            // Prepare a MultiValueMap for the file parameter
            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
//            body.add("filedata", file.getResource());
            body.add("filedata", new ByteArrayResource(decodedFile) {
                @Override
                public String getFilename() {
                    return model.getFileName();  // Return the original filename
                }
            });
            body.add("name", fileName);
    //
//            // Prepare the request entity with the file and headers
            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
            


            // The URL for Alfresco upload endpoint
            String uploadUrl = alfrescoBaseUrl + newFolderNodeId + "/children";

            // Set up the RestTemplate with the FormHttpMessageConverter
            RestTemplate restTemplate = new RestTemplate();
            HttpMessageConverter<?> formHttpMessageConverter = new FormHttpMessageConverter();
            restTemplate.getMessageConverters().add(formHttpMessageConverter);

            // Send the request to Alfresco API
            ResponseEntity<String> response = restTemplate.exchange(uploadUrl, HttpMethod.POST, requestEntity, String.class);

            if (response.getStatusCode().is2xxSuccessful()) {
            	 // Parse the response body using JsonNode to extract the UUID
                JsonNode responseBody = objectMapper.readTree(response.getBody());
                String documentUuid = responseBody.path("entry").path("id").asText();
                alfrescoModel.setDocUUID(documentUuid);
                alfrescoModel.setDocName(fileName);
                if (!documentUuid.isEmpty()) {
                    return alfrescoModel;
                } else {
                    throw new Exception("UUID not found in response.");
                }
            } else {
                throw new Exception("Failed to upload document: " + response.getStatusCode());
            }
		} catch (Exception e) {
//			log.error("Error Occoured During uploading the document Using method"+methodName);
		}
    	
    	 return alfrescoModel;
    	
    }
    
    
    public static MultipartFile convertBase64ToMultipartFile(String base64String, String fileName) throws IOException {
        // Decode Base64 string
        byte[] decodedBytes = Base64.getDecoder().decode(base64String);

        // Create MultipartFile without specifying contentType
        return new MockMultipartFile(fileName, fileName, null, new ByteArrayInputStream(decodedBytes));
    }
    
}
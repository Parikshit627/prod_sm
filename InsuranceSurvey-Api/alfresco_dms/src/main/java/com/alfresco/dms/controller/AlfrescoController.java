package com.alfresco.dms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.alfresco.dms.model.AlfrescoModel;
import com.alfresco.dms.service.AlfrescoService;

import lombok.extern.slf4j.Slf4j;




@RestController
@RequestMapping("/api/alfresco")
@Slf4j
public class AlfrescoController {

    @Autowired
    private AlfrescoService alfrescoService;

    @PostMapping("/insertDocInDMS")
    public ResponseEntity<AlfrescoModel> uploadDocument(
            @RequestParam("file") MultipartFile file) {
    	
    	String methodName ="uploadDocument";
    	AlfrescoModel alfrescoModel = new AlfrescoModel();
    	
        try {
        	log.info("Going to upload Document Using method"+methodName);
        	AlfrescoModel response = alfrescoService.uploadDocument(file);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(alfrescoModel);
        }
    }
    
    
    @PostMapping("/insertDocInDMSWithBase64")
    public ResponseEntity<AlfrescoModel> uploadDocument(
           @RequestBody AlfrescoModel alfrescoModel) {
    	
    	String methodName ="uploadDocument";
    	AlfrescoModel alfrescoModelRes = new AlfrescoModel();
    	
        try {
        	log.info("Going to upload Document Using method"+methodName);
        	AlfrescoModel response = alfrescoService.uploadDocument(alfrescoModel);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(alfrescoModelRes);
        }
    }
    
    @PostMapping("/getDocFromDMS")
    public AlfrescoModel geDocFromDMS(@RequestBody AlfrescoModel dmsForm) {
    	String methodName ="geDocFromDMS";
    	AlfrescoModel res = new AlfrescoModel();
        try {
        	log.info("Going to get Document UUID Using method"+methodName);
			res = alfrescoService.getDocumentBase64(dmsForm.getDocUUID());
		} catch (Exception e) {
			// TODO Auto-generated catch block
			e.printStackTrace();
		}
        
        return res;
    }
    
    @PostMapping("/createFolder")
    public String createFolder(@RequestParam String folderName) {
    	String methodName ="createFolder";
        try {
        	log.info("Going to create New folder Using method"+methodName);
            return alfrescoService.createFolder(folderName);
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }
    
}


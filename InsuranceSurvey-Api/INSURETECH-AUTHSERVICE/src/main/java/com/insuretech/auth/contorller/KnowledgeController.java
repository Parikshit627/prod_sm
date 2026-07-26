package com.insuretech.auth.contorller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.insuretech.auth.model.ResponseModel;
import com.insuretech.auth.service.KnowledgeService;

@RestController
@RequestMapping("/knowledge")
public class KnowledgeController {
	
	Logger log = LoggerFactory.getLogger(RegistrationController.class);
	
	@Autowired
	KnowledgeService knowledgeService;
	
	@GetMapping("/fetchAllknowledgeContent")
	public ResponseModel fetchAllknowledgeContent() {
		String methodName = "fetchAllknowledgeContent";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : fetching All knowledgeContent: " + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			response=knowledgeService.fetchAllknowledgeContent();

		} catch (Exception e) {
			log.error("Response :Exception occure while fetching All knowledgeContent ,exception : : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		
		}
		return response;
	}
	
	@GetMapping("/fetchContentHtmlByGenId")
	public ResponseModel fetchContentHtmlByGenId(@RequestParam Long knowledgeContentPagesGenId){
		String methodName = "fetchContentHtmlByGenId";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : fetching ContentHtml By knowledgeContentPagesGenId: " +knowledgeContentPagesGenId + "  Method Name" + methodName + " Class : "
					+ this.getClass());
			
			if(knowledgeContentPagesGenId==null || knowledgeContentPagesGenId==0L) {
				log.info("Reposne : Inavlid Parameter" + "  Method Name" + methodName + " Class : "
						+ this.getClass());
				response.setMessage("Invalid Parameter");
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
			}

			response=knowledgeService.fetchContentHtmlByGenId(knowledgeContentPagesGenId);

		} catch (Exception e) {
			log.error("Response :Exception occure while fetching ContentHtml ,exception : : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		
		}
		return response;
	}

}

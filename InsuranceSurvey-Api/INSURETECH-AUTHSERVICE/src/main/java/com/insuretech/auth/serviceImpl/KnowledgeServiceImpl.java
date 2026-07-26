package com.insuretech.auth.serviceImpl;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.insuretech.auth.entity.KnowledgeContent;
import com.insuretech.auth.model.KnowledgeContentModel;
import com.insuretech.auth.model.ResponseModel;
import com.insuretech.auth.service.KnowledgeService;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class KnowledgeServiceImpl extends AbstractMasterRepository implements KnowledgeService {

	@Override
	public ResponseModel fetchAllknowledgeContent() {
		String methodName = "fetchAllknowledgeContent";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : fetching All knowledgeContent: " + "  Method Name" + methodName + " Class : "
					+ this.getClass());
			
			List<KnowledgeContent> knowledgeContentList=knowledgeContentRepo.findAllByIsActiveTrue();
			
			if(knowledgeContentList==null || knowledgeContentList.isEmpty()) {
				
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No Data found");
				
				log.info("Respond : NO data foun -- All knowledgeContent:  : " + "  Method Name" + methodName
						+ " Class : " + this.getClass());
				
				return response;
			}
			
			response.setData(knowledgeContentList);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data fetched successfully");
			
			log.info("Respond : data fetched successfully  -- All knowledgeContent:  : " + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("Response :Exception occure while fetching All knowledgeContent ,exception : : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		}
		return response;
	}

	@Override
	public ResponseModel fetchContentHtmlByGenId(Long knowledgeContentPagesGenId) {
		String methodName = "fetchContentHtmlByGenId";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : fetching ContentHtml By knowledgeContentPagesGenId: " +knowledgeContentPagesGenId + "  Method Name" + methodName + " Class : "
					+ this.getClass());
			
			String contentHtml=knowledgeContentPagesRepo.findContentHtmlByKnowledgeContentPagesGenId(knowledgeContentPagesGenId);
			
			if(contentHtml==null || contentHtml.trim().equals("")) {
				
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No Data found");
				
				log.info("Respond : NO data foun -- All ContentHtml By knowledgeContentPagesGenId:   " +knowledgeContentPagesGenId + "  Method Name" + methodName
						+ " Class : " + this.getClass());
				
				return response;
			}
			
			response.setData(contentHtml);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data fetched successfully");
			
			log.info("Respond : data fetched successfully  --All ContentHtml By knowledgeContentPagesGenId:  " +knowledgeContentPagesGenId + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("Response :Exception occure while fetching ContentHtml ,exception : : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		}
		return response;
	}

}

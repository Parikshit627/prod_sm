package com.insuretech.survey.controller;


import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.insuretech.survey.model.AiAnalysisHistoryModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.service.AiAnalysisHistoryService;

@RestController
@RequestMapping("/aiAnalysisHistory")
public class AiAnalysisHistoryController {

    private static final Logger log = LoggerFactory.getLogger(AiAnalysisHistoryController.class);

    @Autowired
    private AiAnalysisHistoryService aiAnalysisHistoryService;

    @PostMapping("/save")
    public ResponseModel saveAiAnalysisHistory(
            @RequestBody AiAnalysisHistoryModel model,
            @RequestHeader(value = "companyGenId", required = false) String authCompanyGenId) {
        String methodName = "saveAiAnalysisHistory";
        ResponseModel response = new ResponseModel();

        try {
            log.info("Request : Saving AI analysis history, Method Name: {}, Class: {}", methodName, this.getClass().getName());
            return aiAnalysisHistoryService.saveAiAnalysisHistory(model, authCompanyGenId);
        } catch (Exception e) {
            log.error("An error occurred in controller while saving AI analysis history: {}", e.getMessage(), e);
            response.setMessage("An unexpected error occurred while saving AI analysis history");
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            return response;
        }
    }

    @GetMapping("/get")
    public ResponseModel getAiAnalysisHistory(
            @RequestParam(required = false) String referenceNo,
            @RequestParam(required = false) String companyGenId,
            @RequestParam(required = false) Long insuranceGenId,
            @RequestParam(required = false) String aiType,
            @RequestHeader(value = "companyGenId", required = false) String authCompanyGenId) {
        String methodName = "getAiAnalysisHistory";
        ResponseModel response = new ResponseModel();

        try {
            log.info("Request : Fetching AI analysis history, Method Name: {}, Class: {}", methodName, this.getClass().getName());
            return aiAnalysisHistoryService.getAiAnalysisHistory(referenceNo, companyGenId, insuranceGenId, aiType, authCompanyGenId);
        } catch (Exception e) {
            log.error("An error occurred in controller while fetching AI analysis history: {}", e.getMessage(), e);
            response.setMessage("An unexpected error occurred while fetching AI analysis history");
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            return response;
        }
    }
}
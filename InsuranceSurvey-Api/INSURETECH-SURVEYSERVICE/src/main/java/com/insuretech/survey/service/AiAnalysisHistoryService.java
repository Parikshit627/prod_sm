package com.insuretech.survey.service;


import com.insuretech.survey.model.AiAnalysisHistoryModel;
import com.insuretech.survey.model.ResponseModel;

public interface AiAnalysisHistoryService {

    ResponseModel saveAiAnalysisHistory(AiAnalysisHistoryModel requestModel, String authCompanyGenId);

    ResponseModel getAiAnalysisHistory(String referenceNo, String companyGenId, Long insuranceGenId, String aiType, String authCompanyGenId);
}
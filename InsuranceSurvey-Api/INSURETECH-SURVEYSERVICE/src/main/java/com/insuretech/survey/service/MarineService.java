package com.insuretech.survey.service;


import com.insuretech.survey.model.MarineAssessmentModel;
import com.insuretech.survey.model.MarineAssessmentSheetModel;
import com.insuretech.survey.model.MarineIncidentFullRequestModel;
import com.insuretech.survey.model.MarineJirFullRequestModel;
import com.insuretech.survey.model.MarinePolicyApiRequestModel;
import com.insuretech.survey.model.ResponseModel;

public interface MarineService {
	//kishore start
	//incident
    ResponseModel saveMarineIncidentDetails(MarineIncidentFullRequestModel request);
    ResponseModel getMarineIncidentDetails(Long cattleIntimationGenId);
    
    //about policy
    ResponseModel saveMarinePolicyDetails(MarinePolicyApiRequestModel requestModel);
    ResponseModel getMarinePolicyDetails(Long cattleIntimationGenId);
    
    // Joint Inspection Report (JIR) Modules
    ResponseModel saveMarineJirDetails(MarineJirFullRequestModel request);
    ResponseModel getMarineJirDetails(Long cattleIntimationGenId);
    
    //kishore end
    

    ResponseModel saveMarineAssessmentDetails(MarineAssessmentModel  request);
    ResponseModel getMarineAssessmentDetails(Long cattleIntimationGenId);
    
    
    
    ResponseModel saveMarineAssessmentSheet(MarineAssessmentSheetModel marineAssessmentSheetModel);
    ResponseModel getMarineAssessmentSheet(Long cattleIntimationGenId);
    
}
package com.misc.service;


import com.misc.model.InspectionFullSheetModel;
import com.misc.model.MarineAssessmentModel;
import com.misc.model.MarineAssessmentSheetModel;
import com.misc.model.MarineIncidentFullRequestModel;
import com.misc.model.MarineJirFullRequestModel;
import com.misc.model.MarinePolicyApiRequestModel;
import com.misc.model.ResponseModel;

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
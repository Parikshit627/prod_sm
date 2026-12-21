package com.misc.service;


import com.misc.model.EngineeringAssessmentModel;
import com.misc.model.EngineeringAssessmentSheetModel;
import com.misc.model.EngineeringEsrFullRequestModel;
import com.misc.model.EngineeringFieldSurveyFullRequestModel;
import com.misc.model.ReplicateMarineRequestModel;
import com.misc.model.ResponseModel;

public interface EngineeringService {
    
	//kishore start
	
	//ESR
	ResponseModel saveEngineeringEsrDetails(EngineeringEsrFullRequestModel request);
    ResponseModel getEngineeringEsrDetails(Long cattleIntimationGenId);
    //ASSESSMENT
    ResponseModel saveEngineeringAssessmentDetails(EngineeringAssessmentModel request);
    ResponseModel getEngineeringAssessmentDetails(Long cattleIntimationGenId);
    ResponseModel saveEngineeringAssessmentSheet(EngineeringAssessmentSheetModel engineeringAssessmentSheetModel);
    ResponseModel getEngineeringAssessmentSheet(Long cattleIntimationGenId);
     
    // FIELD SURVEY (BASIC + ADVANCED)
    ResponseModel saveEngineeringFieldSurveyDetails(EngineeringFieldSurveyFullRequestModel request);
    ResponseModel getEngineeringFieldSurveyDetails(Long cattleIntimationGenId);
    
    // Replica method for Engineering
    ResponseModel replicateEngineeringRequest(ReplicateMarineRequestModel request);
    //kishore end
 // Temporary Reference APIs for Engineering
    ResponseModel createTempReplica(ReplicateMarineRequestModel request);

    ResponseModel getTempReplicasByParentId(Long parentCattleIntimationGenId);
}
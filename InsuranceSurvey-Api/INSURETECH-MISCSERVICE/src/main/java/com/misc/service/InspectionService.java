package com.misc.service;


import com.misc.model.InspectionCardMasterModel;
import com.misc.model.InspectionDetailModel;
import com.misc.model.InspectionValuationModel;
import com.misc.model.InspectionFullSheetModel;
import com.misc.model.ResponseModel;

public interface InspectionService {

	ResponseModel saveInspectionDetails(InspectionDetailModel inspectionDetailModel);

	ResponseModel getInspectionDetails(Long InspectionGenId, String referenceNo);
	
	//kishore start
	//inspection
    ResponseModel saveMarineInspectionSheet(InspectionFullSheetModel request);
    ResponseModel getMarineInspectionSheet(Long inspectionGenId , String cardType);
    
    ResponseModel getInspectionMasterByCardType(String cardType);
    ResponseModel saveInspectionMaster(InspectionCardMasterModel request);
    
    //kishore end
    
    
    ResponseModel getInspectionDashboardData(String companyRegGenId, int page, int size);
    
    ResponseModel saveInspectionEvaluation(InspectionValuationModel request);
	ResponseModel getInspectionEvaluation(Long inspectionGenId);
}

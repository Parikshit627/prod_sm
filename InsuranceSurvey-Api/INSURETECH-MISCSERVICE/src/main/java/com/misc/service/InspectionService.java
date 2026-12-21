package com.misc.service;


import org.springframework.web.multipart.MultipartFile;

import com.misc.model.ExpressInspectionMasterModel;
import com.misc.model.ExpressInspectionSheetModel;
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
    
   // EXPRESS AUTOMOBILE - Start

    ResponseModel getExpressInspectionMaster(String cardType, String companyGenId);

    ResponseModel saveExpressInspectionMaster(ExpressInspectionMasterModel request);

    ResponseModel getExpressInspectionSheet(Long inspectionGenId, String cardType, String companyGenId);

    ResponseModel saveExpressInspectionSheet(ExpressInspectionSheetModel request);

    // EXPRESS AUTOMOBILE - End
    
    //kishore change start 09/12/2026
    
    ResponseModel updateInspectionStatus(Long inspectionGenId, String referenceNo, Integer status, String updatedBy);
    ResponseModel saveInspectionReport(MultipartFile htmlFile, Long inspectionGenId, String docName);
    
    //kishore change end 09/12/2026
    //kishore end
    
    
    ResponseModel getInspectionDashboardData(String companyRegGenId, int page, int size);
    
    ResponseModel saveInspectionEvaluation(InspectionValuationModel request);
	ResponseModel getInspectionEvaluation(Long inspectionGenId);
}

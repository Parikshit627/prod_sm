package com.insuretech.survey.service;

import java.math.BigDecimal;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.List;

import com.insuretech.survey.model.CalculationPartAssessmentProModel;
import com.insuretech.survey.model.DashboardStatusmodel;
import com.insuretech.survey.model.MetalCalculationModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.model.SaveCustomFieldsModel;
import com.insuretech.survey.model.TotalLossModel;

public interface CalculationService {

	ResponseModel calculateMaterialType(
			String metalCode ,
			BigDecimal  amount , 
			Integer  depreciationPercent,
			Integer  gst,
			String companyGenId,
			Long insurenceGenId);
	ResponseModel calculateLabourCalculation(
			Long paintEstmate , 
			Integer lessPaintPercent ,
			Long replaceAmount ,
			Long repairAmount ,
			Integer labourPercent);
	ResponseModel getpannelcalculation(String companyGenId, Long insurenceGenId);
	ResponseModel getpannelcalculation(MetalCalculationModel metalModel);
//	Change -- Aman -- Start
	ResponseModel dashboardRequestStatus(String userLoginId, String companyRegGenId, List<String> roleId,
			String branchId);
//	Change -- Aman -- End
	DashboardStatusmodel dashboardRequestStatusEmail(String email);
//	ResponseModel saveTotalAssessmentPro(CalculationPartAssessmentProModel partCalcModel);
	ResponseModel FindCalculationTotalAssessmentPro(String companyGenId, Long insurenceGenId);
	ResponseModel CalculationLabourTotalAssessmentPro(String companyGenId, Long insurenceGenId);
	 
	ResponseModel fetchMaterialType(String companyGenId,Long insurenceGenId);
	
	//chnges aayush start 24/9/2026
	ResponseModel saveTotalLoss(TotalLossModel model);

	ResponseModel getTotalLoss(String referenceNo);
	
	ResponseModel deleteTotalLoss(String referenceNo);
	//chnges aayush end
	
	ResponseModel insurerDashboardRequestStatus(
	        String userLoginId,
	        String companyRegGenId,
	        List<String> roleId,
	        String branchId,
	        String fullName,
	        List<String> assignedCompanyGenIds,
	        String selectedCompanyGenId
	);
	
	ResponseModel getActiveTotalLossRecommendationTemplate();
	ResponseModel saveTotalLossCustomFields(SaveCustomFieldsModel model);

	ResponseModel getTotalLossCustomFields(String referenceNo);
	ResponseModel deleteAllTotalLossCustomFields(String referenceNo);

	ResponseModel deleteSingleTotalLossCustomField(Long customFieldId);
}

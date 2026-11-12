package com.insuretech.survey.service;

import java.util.List;

import com.insuretech.survey.model.CalculationLabourAssessmentProModel;
import com.insuretech.survey.model.CalculationPartAssessmentProModel;
import com.insuretech.survey.model.ConclusionAssessmentProModel;
import com.insuretech.survey.model.FinalSubmissionRequest;
import com.insuretech.survey.model.ILAModel;
import com.insuretech.survey.model.LabourAssessmentProJson;
import com.insuretech.survey.model.PartsAssessmentProJson;
import com.insuretech.survey.model.PhotoWizardModel;
import com.insuretech.survey.model.RIReportModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.model.SurveyWizardModel;
import com.insuretech.survey.model.WorkflowModel;
import com.insuretech.survey.model.WorkshopPartsResponseModel;

public interface SaveSurveyWizadService {

	ResponseModel saveSurveyWizad(SurveyWizardModel surveyWizardModel);
	
	ResponseModel getSurveyWizad(String companyGenId,Long insurenceGenId,String workedByUserId );
	
	ResponseModel finalDocumentSubmmsion(FinalSubmissionRequest finalSubmissionRequest);

	ResponseModel workflowBySurveyor(WorkflowModel workflowModel);

	ResponseModel ViewAssessmentPro(String companyGenId, Long insurenceGenId);

	ResponseModel LabourAssessmentPro(LabourAssessmentProJson models);

	ResponseModel ViewLabourAssessmentPro(String companyGenId, Long insurenceGenId);

	ResponseModel deletePartAndLabourAssessmentPro(List<Long> idList, Long insurenceGenId);
	
	ResponseModel deleteLabourAssessmentPro(List<Long> idList, Long insurenceGenId);

	ResponseModel ViewAssessmentProSabRowNo(String companyGenId, Long insurenceGenId, Integer sabRowNo);

	ResponseModel saveAssesmentPro(PartsAssessmentProJson models);

	ResponseModel conclusionAssessmentPro(ConclusionAssessmentProModel models);

	ResponseModel viewconclusionAssessment(String companyGenId, Long insurenceGenId);

	ResponseModel StatusPhotoWizard(PhotoWizardModel model);

//	ResponseModel getAggregatedValues(String companyGenId, Long insurenceGenId);
	
	ResponseModel saveAssesmentPannelPro(CalculationPartAssessmentProModel pannelCal);
	
	ResponseModel saveLabourAssessmentPannelPro(CalculationLabourAssessmentProModel pannelCal);
	
	ResponseModel deleteAssemblyAndLabourEntry(List<Long> idList, Long insurenceGenId);
	
	ResponseModel saveRIReport(RIReportModel model);

	ResponseModel getRIReport(String referenceNo);
	
	ResponseModel saveILA(ILAModel model);

	ResponseModel getILA(String companyGenId, Long insurenceGenId,String referenceNo,String assetNumber);
	
	ResponseModel saveWorkshopParts(List<WorkshopPartsResponseModel> models);

	ResponseModel getWorkshopParts(
	        String companyGenId,
	        Long insurenceGenId,
	        String referenceNo,
	        String assetNumber
	);
	
	ResponseModel deleteILA(
	        String companyGenId,
	        Long insurenceGenId,
	        String referenceNo,
	        String assetNumber
	);

	ResponseModel deleteWorkshopParts(
	        String companyGenId,
	        Long insurenceGenId,
	        String referenceNo,
	        String assetNumber
	);
	
}

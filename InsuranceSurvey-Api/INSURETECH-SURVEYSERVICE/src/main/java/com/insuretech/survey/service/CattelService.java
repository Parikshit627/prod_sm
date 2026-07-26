package com.insuretech.survey.service;
import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.insuretech.survey.model.AboutClaimModel;
import com.insuretech.survey.model.AboutLossModel;
import com.insuretech.survey.model.AnnexureCoverPageModel;
import com.insuretech.survey.model.CattleAnnexureChecklistModel;
import com.insuretech.survey.model.CattleAssessmentModel;
import com.insuretech.survey.model.CattleConclusionRequestModel;
import com.insuretech.survey.model.CattleCoordinatesModel;
import com.insuretech.survey.model.CattleIncidentFullRequestModel;
import com.insuretech.survey.model.CattleIntimationDetailsModel;
import com.insuretech.survey.model.CattleParametersTabModel;
import com.insuretech.survey.model.CattleScheduleTabModel;
import com.insuretech.survey.model.MarineCommunicationModel;
import com.insuretech.survey.model.PolicyApiRequestModel;
import com.insuretech.survey.model.ResponseModel;
//import com.insuretech.survey.model.CattleAdditionalDetailModel;
//import com.insuretech.survey.model.CattleLivestockDetailModel;

public interface CattelService {

	ResponseModel saveCattelIntimationDetails(CattleIntimationDetailsModel cattelIntimationDetailsModel);

	ResponseModel getCattelIntimationDetails(Long cattleIntimationGenId, String referenceNo);

	ResponseModel geCatteltDashboardData(String userSurveyorLoginId, String companyRegGenId,String roleId,int page,int size,  List<String> nonMotorType   );
    
	ResponseModel savePolicyDetails(PolicyApiRequestModel requestModel);
	
	ResponseModel getAboutPolicyDetails(Long cattleIntimationGenId);
	
	ResponseModel saveAboutLoss(AboutLossModel request);
	
	ResponseModel getAboutLossDetails(Long cattleIntimationGenId);
	
	ResponseModel saveAnnexureCoverPage(AnnexureCoverPageModel request);
	
	ResponseModel getAnnexureCoverPage(Long cattleIntimationGenId);
	
	ResponseModel saveAboutClaim(AboutClaimModel request);
	
	ResponseModel getAboutClaim(Long cattleIntimationGenId);
	
//	ResponseModel getAllAboutPolicyDetails();
	
	ResponseModel saveIncidentDetails(CattleIncidentFullRequestModel cattleIncidentFullRequestModel);
	ResponseModel getIncidentDetails(Long cattleIntimationGenId);

	
	ResponseModel saveCattleConclusionDetails( CattleConclusionRequestModel request);
	ResponseModel getCattleConclusionDetails(Long cattleIntimationGenId);
	
//	ResponseModel saveIncidentDetails(CattleAdditionalDetailModel cattleAdditionalDetailModel);
//	ResponseModel saveLivestockDetails(CattleLivestockDetailModel cattleLivestockDetailModel);
	
	
	ResponseModel saveCattleCoordinates(CattleCoordinatesModel cattleCoordinatesModel);
	
	ResponseModel getCattleCoordinates(Long cattleIntimationGenId);
	
	ResponseModel saveCattleAssessment( CattleAssessmentModel request);
	ResponseModel getCattleAssessment(Long cattleIntimationGenId);
	
	ResponseModel saveCattleSchedule( CattleScheduleTabModel request);
	ResponseModel getCattleSchedule(Long cattleIntimationGenId);
	
	ResponseModel saveCattleParameters( CattleParametersTabModel request);
	ResponseModel getCattleParameters(Long cattleIntimationGenId);

	ResponseModel saveCattleReport(MultipartFile htmlFile,Long cattleIntimationGenId,String docName);
	
	ResponseModel saveCattleAnnexureChecklist(CattleAnnexureChecklistModel cattleAnnexureChecklistModel);
	
	ResponseModel getCattleAnnexureChecklist(Long cattleIntimationGenId);
	
	ResponseModel getAboutLossByType(String nonMotorType);

	ResponseModel saveMarineCommunication(MarineCommunicationModel request);
	
	ResponseModel getMarineCommunication(Long cattleIntimationGenId);
	
	ResponseModel getCommunicationByType(String nonMotorType);
	
	ResponseModel getConclusionByType(String nonMotorType);
}

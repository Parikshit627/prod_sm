package com.misc.service;
import java.util.List;

import org.springframework.web.multipart.MultipartFile;

//import com.insuretech.survey.model.CattleAdditionalDetailModel;
//import com.insuretech.survey.model.CattleLivestockDetailModel;
import com.misc.model.AboutClaimModel;
import com.misc.model.AboutLossModel;
import com.misc.model.AnnexureCoverPageModel;
import com.misc.model.CattleAnnexureChecklistModel;
import com.misc.model.CattleAssessmentModel;
import com.misc.model.CattleConclusionRequestModel;
import com.misc.model.CattleCoordinatesModel;
import com.misc.model.CattleIncidentFullRequestModel;
import com.misc.model.CattleIntimationDetailsModel;
import com.misc.model.CattleParametersTabModel;
import com.misc.model.CattleScheduleTabModel;
import com.misc.model.MarineCommunicationModel;
import com.misc.model.PolicyApiRequestModel;
import com.misc.model.ResponseModel;
import com.misc.model.ReplicateMarineRequestModel;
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

	ResponseModel deleteAllCattleReports(Long cattleIntimationGenId);

	ResponseModel deleteCattleReport(Long cattleIntimationGenId, String docName);
	
	ResponseModel saveCattleAnnexureChecklist(CattleAnnexureChecklistModel cattleAnnexureChecklistModel);
	
	ResponseModel getCattleAnnexureChecklist(Long cattleIntimationGenId);
	
	ResponseModel getAboutLossByType(String nonMotorType);

	ResponseModel saveMarineCommunication(MarineCommunicationModel request);
	
	ResponseModel getMarineCommunication(Long cattleIntimationGenId);
	
	ResponseModel getCommunicationByType(String nonMotorType);
	
	ResponseModel getConclusionByType(String nonMotorType);
	//
	ResponseModel createTempReplica(ReplicateMarineRequestModel request);

	ResponseModel getTempReplicasByParentId(Long parentCattleIntimationGenId);

	ResponseModel replicateCattleRequest(ReplicateMarineRequestModel request);
}

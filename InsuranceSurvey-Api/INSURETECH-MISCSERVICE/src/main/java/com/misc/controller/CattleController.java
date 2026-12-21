package com.misc.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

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
import com.misc.service.CattelService;
import com.misc.model.ReplicateMarineRequestModel;

@RestController
@RequestMapping("/cattle")
public class CattleController {

	Logger log = LoggerFactory.getLogger(CattleController.class);

	@Autowired
	CattelService cattelService;

	@PostMapping("/deleteReport")
	public ResponseModel deleteReport(@RequestParam Long cattleIntimationGenId, @RequestParam String docName) {
		log.info("Request : deleting report {} for cattleIntimationGenId: {}", docName, cattleIntimationGenId);
		return cattelService.deleteCattleReport(cattleIntimationGenId, docName);
	}

	@PostMapping("/deleteAllReports")
	public ResponseModel deleteAllReports(@RequestParam Long cattleIntimationGenId) {
		log.info("Request : deleting all generated reports for cattleIntimationGenId: {}", cattleIntimationGenId);
		return cattelService.deleteAllCattleReports(cattleIntimationGenId);
	}

	@PostMapping("/saveCattelIntimationDetails")
	public ResponseModel saveCattelIntimationDetails(
			@RequestBody CattleIntimationDetailsModel cattelIntimationDetailsModel) {
		String methodName = "saveCattelIntimationDetails";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Saving cattel intimation details by  CreatedBy: "
					+ cattelIntimationDetailsModel.getMetaData().getCreatedBy() + "  Method Name" + methodName
					+ " Class : " + this.getClass());

			if (cattelIntimationDetailsModel.getMetaData().getCompanyGenId() == null
					|| (cattelIntimationDetailsModel.getMetaData().getCompanyGenId()).equalsIgnoreCase("")) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : companyGenId");

				log.info("Response : Invalid companyGenId" + "  Method Name" + methodName + " Class : "
						+ this.getClass());

			} else {
				response = cattelService.saveCattelIntimationDetails(cattelIntimationDetailsModel);
			}

		} catch (Exception e) {
			log.error("Response : An error occurred while Saving cattel intimation details  " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@GetMapping("/getCattelIntimationDetails")
	public ResponseModel getCattelIntimationDetails(@RequestParam(required = false) Long cattleIntimationGenId,
			@RequestParam(required = false) String referenceNo) {
		String methodName = "getCattelIntimationDetails";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Finding cattel intimation details by  cattleIntimationGenId : " + cattleIntimationGenId
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			if ((cattleIntimationGenId == null || cattleIntimationGenId == 0L)
					&& (referenceNo == null || referenceNo.equalsIgnoreCase(""))) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter ");

				log.info("Response : Invalid parameter - cattleIntimationGenId : " + cattleIntimationGenId
						+ ",referenceNo : " + referenceNo + "  Method Name" + methodName + " Class : "
						+ this.getClass());

			} else {
				response = cattelService.getCattelIntimationDetails(cattleIntimationGenId, referenceNo);
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching cattel intimation details " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@GetMapping("/geCatteltDashboardData")
	public ResponseModel geCatteltDashboardData(@RequestParam String userSurveyorLoginId,
			@RequestParam String companyRegGenId, @RequestParam String roleId,
			@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size,  @RequestParam(required = false) List<String> nonMotorType) {
		String methodName = "getCattelIntimationDetails";
		ResponseModel response = new ResponseModel();

		try {

			log.info("Request : Finding cattel dashboard data by  userSurveyorLoginId : " + userSurveyorLoginId
					+ ", companyRegGenId : " + companyRegGenId + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			if (userSurveyorLoginId != null && !userSurveyorLoginId.isBlank() && companyRegGenId != null
					&& !companyRegGenId.isBlank() && roleId != null && !roleId.isBlank()) {

				response = cattelService.geCatteltDashboardData(userSurveyorLoginId, companyRegGenId, roleId, page,
						size,nonMotorType);

			} else {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter ");

				log.info("Request : Invalid parameter -- cattel dashboard data by  userSurveyorLoginId : "
						+ userSurveyorLoginId + ", companyRegGenId : " + companyRegGenId + "  Method Name" + methodName
						+ " Class : " + this.getClass());
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while finding cattel dashboard data ,error : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@PostMapping("/saveIncidentDetails")
	public ResponseModel saveIncidentDetails(@RequestBody CattleIncidentFullRequestModel request) {

		String methodName = "saveIncidentDetails";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Saving FULL incident details by CreatedBy : "
					+ (request.getMetaData() != null ? request.getMetaData().getCreatedBy() : "NA") + " Method Name : "
					+ methodName + " Class : " + this.getClass());

			response = cattelService.saveIncidentDetails(request);

		} catch (Exception e) {

			log.error("Response : Error while saving FULL incident details , error : " + e.getMessage()
					+ " Method Name : " + methodName + " Class : " + this.getClass());

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@GetMapping("/getIncidentDetails")
	public ResponseModel getIncidentDetails(@RequestParam(required = false) Long cattleIntimationGenId) {

		String methodName = "getIncidentDetails";
		ResponseModel response = new ResponseModel();

		try {

			log.info("Request : Finding incident details by cattleIntimationGenId : {} | Method Name : {}",
					cattleIntimationGenId, methodName);

			/* ===================== VALIDATION ===================== */

			if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");

			} else {

				response = cattelService.getIncidentDetails(cattleIntimationGenId);
			}

		} catch (Exception e) {

			log.error("Respond : An error occurred while fetching incident details | Method : {} | Error : {}",
					methodName, e.getMessage());

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@PostMapping("/savePolicyDetails")
	public ResponseModel savePolicyDetails(@RequestBody PolicyApiRequestModel policyApiRequestModel) {
		String methodName = "savePolicyDetails";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Saving cattle Policy details for Company: "
					+ policyApiRequestModel.getMetadata().getCompanyGenId() + " | Method: " + methodName);

			if (policyApiRequestModel.getMetadata().getCompanyGenId() == null
					|| (policyApiRequestModel.getMetadata().getCompanyGenId()).equalsIgnoreCase("")) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : companyGenId");

				log.info("Response : Invalid companyGenId" + "  Method Name" + methodName + " Class : "
						+ this.getClass());

			} else {
				response = cattelService.savePolicyDetails(policyApiRequestModel);
			}

		} catch (Exception e) {
			log.error("Response : An error occurred while Saving cattel intimation details  " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@GetMapping("/getAboutPolicyDetails")
	public ResponseModel getAboutPolicyDetails(@RequestParam(required = false) Long cattleIntimationGenId) {
		String methodName = "getAboutPolicyDetails";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Finding policy details by cattleIntimationGenId : " + cattleIntimationGenId
					+ "  Method Name: " + methodName);

			if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");
			} else {
				response = cattelService.getAboutPolicyDetails(cattleIntimationGenId);
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching policy details " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

//	@GetMapping("/getAllAboutPolicyDetails")
//	public ResponseModel getAllAboutPolicyDetails() {
//	    String methodName = "getAllAboutPolicyDetails";
//	    ResponseModel response = new ResponseModel();
//	    try {
//	        log.info("Request : Fetching all policy details | Method Name: " + methodName);
//	        response = cattelService.getAllAboutPolicyDetails();
//	    } catch (Exception e) {
//	        log.error("Respond : Error fetching all policy details: " + e.getMessage());
//	        response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
//	        response.setMessage("Error : " + e.getLocalizedMessage());
//	    }
//	    return response;
//	}

//
	@PostMapping("/saveConclusion")
	public ResponseModel saveConclusion(@RequestBody CattleConclusionRequestModel request) {

		String methodName = "saveConclusion";
		ResponseModel response = new ResponseModel();

		try {
			Long intimationGenId = null;

			if (request != null && request.getMetaData() != null) {
				intimationGenId = request.getMetaData().getCattleIntimationGenId();
			}

			log.info("Request : Saving Conclusion | cattleIntimationGenId : {} | Method : {} | Class : {}",
					intimationGenId, methodName, this.getClass().getSimpleName());

			response = cattelService.saveCattleConclusionDetails(request);

		} catch (Exception e) {

			log.error("Error while saving conclusion | Method : {} | Class : {} | Error : {}", methodName,
					this.getClass().getSimpleName(), e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error while saving cattle conclusion");
		}

		return response;
	}

	@GetMapping("/getConclusion")
	public ResponseModel getConclusion(@RequestParam(required = false) Long cattleIntimationGenId) {

		String methodName = "getConclusion";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Finding cattle conclusion by cattleIntimationGenId : {} | Method Name : {}",
					cattleIntimationGenId, methodName);

			if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");

				log.info("Response : Invalid parameter cattleIntimationGenId : {} | Method Name : {}",
						cattleIntimationGenId, methodName);

			} else {
				response = cattelService.getCattleConclusionDetails(cattleIntimationGenId);
			}

		} catch (Exception e) {

			log.error("Respond : An error occurred while fetching cattle conclusion | Method Name : {} | Error : {}",
					methodName, e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@PostMapping("/saveAboutLoss")
	public ResponseModel saveAboutLoss(@RequestBody AboutLossModel requestModel) {
		String methodName = "saveAboutLoss";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Saving Loss details for ID: " + requestModel.getMetaData().getCattleIntimationGenId());
			log.info("Request : Saving Loss details for ID: " + requestModel.getMetaData().getCattleIntimationGenId());

			if (requestModel.getMetaData().getCompanyGenId() == null) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("companyGenId is mandatory");
			} else {
				response = cattelService.saveAboutLoss(requestModel);
			}
		} catch (Exception e) {
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@GetMapping("/getAboutLossDetails")
	public ResponseModel getAboutLossDetails(@RequestParam(required = false) Long cattleIntimationGenId) {
		String methodName = "getAboutLossDetails";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Finding loss details by cattleIntimationGenId : " + cattleIntimationGenId
					+ "  Method Name: " + methodName);

			if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");
			} else {
				response = cattelService.getAboutLossDetails(cattleIntimationGenId);
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching loss details " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@PostMapping("/saveAnnexureCoverPage")
	public ResponseModel saveAnnexureCoverPage(@RequestBody AnnexureCoverPageModel request) {
		String methodName = "saveAnnexureCoverPage";
		ResponseModel response = new ResponseModel();
		try {
			log.info(
					"Request : Saving Annexure Cover Page for ID: " + request.getMetaData().getCattleIntimationGenId());

			if (request.getMetaData().getCattleIntimationGenId() == null
					|| request.getMetaData().getCattleIntimationGenId() == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");
			} else {
				response = cattelService.saveAnnexureCoverPage(request);
			}
		} catch (Exception e) {
			log.error("Response error in " + methodName + ": " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@GetMapping("/getAnnexureCoverPage")
	public ResponseModel getAnnexureCoverPage(@RequestParam(required = false) Long cattleIntimationGenId) {
		String methodName = "getAnnexureCoverPage";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Finding Annexure Cover Page by ID: " + cattleIntimationGenId);

			if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");
			} else {
				response = cattelService.getAnnexureCoverPage(cattleIntimationGenId);
			}
		} catch (Exception e) {
			log.error("Respond error in " + methodName + ": " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@PostMapping("/saveCattleCoordinates")
	public ResponseModel saveCattleCoordinates(@RequestBody CattleCoordinatesModel cattleCoordinatesModel) {
		String methodName = "saveCattleCoordinates";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Saving cattel Coordinates by  cattleIntimationGenId : "
					+ cattleCoordinatesModel.getCattleIntimationGenId() + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			if (cattleCoordinatesModel.getCattleIntimationGenId() == null
					|| cattleCoordinatesModel.getCattleIntimationGenId() == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");
			} else {
				response = cattelService.saveCattleCoordinates(cattleCoordinatesModel);
			}
		} catch (Exception e) {
			log.error("Respond : An error occurred while Saving cattel Coordinates details " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;

	}

	@GetMapping("/getCattleCoordinates")
	public ResponseModel getCattleCoordinates(@RequestParam Long cattleIntimationGenId) {
		String methodName = "getCattleCoordinates";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : fetching cattle Coordinates by  cattleIntimationGenId : " + cattleIntimationGenId
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");
			} else {
				response = cattelService.getCattleCoordinates(cattleIntimationGenId);
			}
		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching cattel Coordinates details " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@PostMapping("/saveCattleAssessment")
	public ResponseModel saveCattleAssessment(@RequestBody CattleAssessmentModel request) {

		String methodName = "saveCattleAssessment";
		ResponseModel response = new ResponseModel();

		try {
			Long intimationGenId = null;

			if (request != null && request.getMetaData() != null) {
				intimationGenId = request.getMetaData().getCattleIntimationGenId();
			}

			log.info("Request : Saving Assessement | cattleIntimationGenId : {} | Method : {} | Class : {}",
					intimationGenId, methodName, this.getClass().getSimpleName());

			response = cattelService.saveCattleAssessment(request);

		} catch (Exception e) {

			log.error("Error while saving conclusion | Method : {} | Class : {} | Error : {}", methodName,
					this.getClass().getSimpleName(), e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error while saving cattle Assessment");
		}

		return response;
	}

	@GetMapping("/getCattleAssessment")
	public ResponseModel getCattleAssessment(@RequestParam(required = false) Long cattleIntimationGenId) {

		String methodName = "getCattleAssessment";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Finding cattle assessment by cattleIntimationGenId : {} | Method Name : {}",
					cattleIntimationGenId, methodName);

			if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");

				log.info("Response : Invalid parameter cattleIntimationGenId : {} | Method Name : {}",
						cattleIntimationGenId, methodName);

			} else {
				response = cattelService.getCattleAssessment(cattleIntimationGenId);
			}

		} catch (Exception e) {

			log.error("Respond : An error occurred while fetching cattle conclusion | Method Name : {} | Error : {}",
					methodName, e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@PostMapping("/saveAboutClaim")
	public ResponseModel saveAboutClaim(@RequestBody AboutClaimModel request) {
		String methodName = "saveAboutClaim";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Saving About Claim for ID: " + request.getMetaData().getCattleIntimationGenId());

			if (request.getMetaData().getCattleIntimationGenId() == null
					|| request.getMetaData().getCattleIntimationGenId() == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");
			} else {
				response = cattelService.saveAboutClaim(request);
			}
		} catch (Exception e) {
			log.error("Response error in " + methodName + ": " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@GetMapping("/getAboutClaim")
	public ResponseModel getAboutClaim(@RequestParam(required = false) Long cattleIntimationGenId) {
		String methodName = "getAboutClaim";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Finding About Claim by ID: " + cattleIntimationGenId);

			if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");
			} else {
				response = cattelService.getAboutClaim(cattleIntimationGenId);
			}
		} catch (Exception e) {
			log.error("Respond error in " + methodName + ": " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@PostMapping("/saveSchedule")
	public ResponseModel saveSchedule(@RequestBody CattleScheduleTabModel request) {

		String methodName = "saveSchedule";
		ResponseModel response = new ResponseModel();

		try {
			Long intimationGenId = null;

			if (request != null && request.getMetaData() != null) {
				intimationGenId = request.getMetaData().getCattleIntimationGenId();
			}

			log.info("Request : Saving Schedule | cattleIntimationGenId : {} | Method : {} | Class : {}",
					intimationGenId, methodName, this.getClass().getSimpleName());

			response = cattelService.saveCattleSchedule(request);

		} catch (Exception e) {

			log.error("Error while saving schedule | Method : {} | Class : {} | Error : {}", methodName,
					this.getClass().getSimpleName(), e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error while saving cattle schedule");
		}

		return response;
	}

	@GetMapping("/getSchedule")
	public ResponseModel getSchedule(@RequestParam(required = false) Long cattleIntimationGenId) {

		String methodName = "getSchedule";
		ResponseModel response = new ResponseModel();

		try {

			log.info("Request : Finding cattle schedule by cattleIntimationGenId : {} | Method Name : {}",
					cattleIntimationGenId, methodName);

			if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");

				log.info("Response : Invalid parameter cattleIntimationGenId : {} | Method Name : {}",
						cattleIntimationGenId, methodName);

			} else {
				response = cattelService.getCattleSchedule(cattleIntimationGenId);
			}

		} catch (Exception e) {

			log.error("Respond : An error occurred while fetching cattle schedule | Method Name : {} | Error : {}",
					methodName, e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@PostMapping("/saveCattleParameters")
	public ResponseModel saveCattleParameters(@RequestBody CattleParametersTabModel request) {

		String methodName = "saveCattleParameters";
		ResponseModel response = new ResponseModel();

		try {

			Long intimationGenId = null;
			if (request != null && request.getMetaData() != null) {
				intimationGenId = request.getMetaData().getCattleIntimationGenId();
			}

			log.info("Request : Saving Cattle Parameters | cattleIntimationGenId : {} | Method : {} | Class : {}",
					intimationGenId, methodName, this.getClass().getSimpleName());

			response = cattelService.saveCattleParameters(request);

		} catch (Exception e) {

			log.error("Error while saving cattle parameters | Method : {} | Class : {} | Error : {}", methodName,
					this.getClass().getSimpleName(), e.getMessage(), e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error while saving cattle parameters");
		}

		return response;
	}

	@GetMapping("/getCattleParameters")
	public ResponseModel getCattleParameters(@RequestParam Long cattleIntimationGenId) {

		String methodName = "getCattleParameters";
		ResponseModel response = new ResponseModel();

		try {

			log.info("Request : Fetching Cattle Parameters | cattleIntimationGenId : {} | Method : {}",
					cattleIntimationGenId, methodName);

			if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");
			} else {
				response = cattelService.getCattleParameters(cattleIntimationGenId);
			}

		} catch (Exception e) {

			log.error("Error while fetching cattle parameters | Method : {} | Error : {}", methodName, e.getMessage(),
					e);

			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error while fetching cattle parameters");
		}

		return response;
	}

	@PostMapping(value = "/saveCattleReport", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseModel saveCattleReport(@RequestParam("file") MultipartFile htmlFile,
			@RequestParam Long cattleIntimationGenId, @RequestParam(required = false) String docName) {
		String methodName = "saveCattleInvoiceReport";
		ResponseModel response = new ResponseModel();
		try {

			log.info("Request : saving Cattle InvoiceReport by cattleIntimationGenId : " + cattleIntimationGenId
					+ "  Method Name" + methodName + " Class : " + this.getClass());
			if (htmlFile != null && cattleIntimationGenId != null && cattleIntimationGenId != 0L) {
				response = cattelService.saveCattleReport(htmlFile, cattleIntimationGenId, docName);
			} else {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter ");

				log.info("Response : Invalid parameter" + "  Method Name" + methodName + " Class : " + this.getClass());
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while Saving InvoiceReport ,error : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@PostMapping("/saveCattleAnnexureChecklist")
	public ResponseModel saveCattleAnnexureChecklist(
			@RequestBody CattleAnnexureChecklistModel cattleAnnexureChecklistModel) {
		String methodName = "saveCattleAnnexureChecklist";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Saving cattel Annexure Checklist details by  CattleIntimationGenId : "
					+ cattleAnnexureChecklistModel.getMetaData().getCattleIntimationGenId() + "  Method Name"
					+ methodName + " Class : " + this.getClass());

			if (cattleAnnexureChecklistModel.getMetaData().getCompanyGenId() == null
					|| (cattleAnnexureChecklistModel.getMetaData().getCompanyGenId()).equalsIgnoreCase("")
					|| cattleAnnexureChecklistModel.getMetaData().getCattleIntimationGenId() == null
					|| cattleAnnexureChecklistModel.getMetaData().getCattleIntimationGenId() == 0L) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : companyGenId");

				log.info("Response : Invalid companyGenId :"
						+ cattleAnnexureChecklistModel.getMetaData().getCompanyGenId() + " , CattleIntimationGenId : "
						+ cattleAnnexureChecklistModel.getMetaData().getCattleIntimationGenId() + "  Method Name"
						+ methodName + " Class : " + this.getClass());

			} else {
				response = cattelService.saveCattleAnnexureChecklist(cattleAnnexureChecklistModel);
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while Saving cattel Annexure Checklist details ,error : "
					+ e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}
	
	@GetMapping("/getCattleAnnexureChecklist")
	public ResponseModel getCattleAnnexureChecklist(@RequestParam(required = false) Long cattleIntimationGenId) {
		String methodName = "getCattleAnnexureChecklist";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Finding cattel AnnexureChecklist by  cattleIntimationGenId : " + cattleIntimationGenId
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			if ((cattleIntimationGenId == null || cattleIntimationGenId == 0L)) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter ");

				log.info("Response : Invalid parameter - cattleIntimationGenId : " + cattleIntimationGenId
						+  "  Method Name" + methodName + " Class : "
						+ this.getClass());

			} else {
				response = cattelService.getCattleAnnexureChecklist(cattleIntimationGenId);
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching cattel AnnexureChecklist " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}
	
	@GetMapping("/getAboutLossByType")
	public ResponseModel getAboutLossByType(@RequestParam String nonMotorType) {

	    String methodName = "getAboutLossByType";
	    ResponseModel response = new ResponseModel();

	    try {
	        log.info("Request received for {} with nonMotorType : {}", methodName, nonMotorType);

	        // ✅ validation
	        if (nonMotorType == null || nonMotorType.trim().isEmpty()) {
	            log.warn("Invalid nonMotorType received in {}", methodName);

	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
	            response.setMessage("nonMotorType is required");
	            return response;
	        }

	        // ✅ service call
	        response = cattelService.getAboutLossByType(nonMotorType);

	        log.info("Response sent successfully for type : {}", nonMotorType);

	    } catch (Exception e) {

	        log.error("Error in {} Method for type : {} Error : {}",
	                methodName, nonMotorType, e.getMessage(), e);

	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Something went wrong");
	    }

	    return response;
	}
	
	@GetMapping("/getCommunicationByType")
	public ResponseModel getCommunicationByType(@RequestParam String nonMotorType) {

	    String methodName = "getCommunicationByType";
	    ResponseModel response = new ResponseModel();

	    try {
	        log.info("Request received for {} with nonMotorType : {}", methodName, nonMotorType);

	        // ✅ validation
	        if (nonMotorType == null || nonMotorType.trim().isEmpty()) {
	            log.warn("Invalid nonMotorType received in {}", methodName);

	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
	            response.setMessage("nonMotorType is required");
	            return response;
	        }

	        // ✅ service call
	        response = cattelService.getCommunicationByType(nonMotorType);

	        log.info("Response sent successfully for type : {}", nonMotorType);

	    } catch (Exception e) {

	        log.error("Error in {} Method for type : {} Error : {}",
	                methodName, nonMotorType, e.getMessage(), e);

	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Something went wrong");
	    }

	    return response;
	}
	
	
	
	@PostMapping("/saveMarineCommunication")
	public ResponseModel saveMarineCommunication(@RequestBody MarineCommunicationModel requestModel) {
		String methodName = "saveMarineCommunication";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Saving MarineCommunication for ID: " + requestModel.getMetaData().getCattleIntimationGenId());
			log.info("Request : Saving Marine Communication: " + requestModel.getMetaData().getCattleIntimationGenId());

			if (requestModel.getMetaData().getCompanyGenId() == null) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("companyGenId is mandatory");
			} else {
				response = cattelService.saveMarineCommunication(requestModel);
			}
		} catch (Exception e) {
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@GetMapping("/getMarineCommunication")
	public ResponseModel getMarineCommunication(@RequestParam(required = false) Long cattleIntimationGenId) {
		String methodName = "getMarineCommunication";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Finding Marine Communication detials by cattleIntimationGenId : " + cattleIntimationGenId
					+ "  Method Name: " + methodName);

			if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : cattleIntimationGenId");
			} else {
				response = cattelService.getMarineCommunication(cattleIntimationGenId);
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching loss details " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}
	
	@GetMapping("/getConclusionByType")
	public ResponseModel getConclusionByType(@RequestParam String nonMotorType) {

	    String methodName = "getConclusionByType";
	    ResponseModel response = new ResponseModel();

	    try {
	        log.info("Request received for {} with nonMotorType : {}", methodName, nonMotorType);

	        // ✅ validation
	        if (nonMotorType == null || nonMotorType.trim().isEmpty()) {
	            log.warn("Invalid nonMotorType received in {}", methodName);

	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
	            response.setMessage("nonMotorType is required");
	            return response;
	        }

	        // ✅ service call
	        response = cattelService.getConclusionByType(nonMotorType);

	        log.info("Response sent successfully for type : {}", nonMotorType);

	    } catch (Exception e) {

	        log.error("Error in {} Method for type : {} Error : {}",
	                methodName, nonMotorType, e.getMessage(), e);

	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Something went wrong");
	    }

	    return response;
	}
	//abhi start
	@PostMapping("/createTempReplica")
	public ResponseModel createTempReplica(@RequestBody ReplicateMarineRequestModel request) {
	    return cattelService.createTempReplica(request);
	}

	@GetMapping("/getTempReplicas")
	public ResponseModel getTempReplicas(
	        @RequestParam(required = true) Long parentCattleIntimationGenId) {

	    ResponseModel response = new ResponseModel();

	    try {
	        if (parentCattleIntimationGenId == null || parentCattleIntimationGenId == 0L) {
	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
	            response.setMessage("parentCattleIntimationGenId must be provided.");
	            return response;
	        }

	        response = cattelService.getTempReplicasByParentId(parentCattleIntimationGenId);

	    } catch (Exception e) {
	        log.error("Error executing getTempReplicas: {}", e.getMessage(), e);
	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error: " + e.getLocalizedMessage());
	    }

	    return response;
	}

	@PostMapping("/replicateCattleRequest")
	public ResponseModel replicateCattleRequest(@RequestBody ReplicateMarineRequestModel request) {
	    return cattelService.replicateCattleRequest(request);
	}

}

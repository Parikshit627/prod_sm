package com.misc.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.misc.model.MarineAssessmentModel;
import com.misc.model.MarineAssessmentSheetModel;
import com.misc.model.MarineIncidentFullRequestModel;
import com.misc.model.InspectionFullSheetModel;
import com.misc.model.MarineJirFullRequestModel;
import com.misc.model.MarinePolicyApiRequestModel;
import com.misc.model.ReplicateMarineRequestModel;
import com.misc.model.ResponseModel;
import com.misc.service.MarineService;

@RestController
@RequestMapping("/marine")
public class MarineController {

    private static final Logger log = LoggerFactory.getLogger(MarineController.class);
    //kishore start
    @Autowired 
    private MarineService marineService;

    @PostMapping("/saveIncidentDetails")
    public ResponseModel saveIncidentDetails(@RequestBody MarineIncidentFullRequestModel request) {
        String method = "saveIncidentDetails";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context received inside /marine/saveIncidentDetails mapping configuration.");
            if (request == null || request.getMetaData() == null || request.getMetaData().getCattleIntimationGenId() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Malformed payload structure validation exception: Context parameters evaluation dropped.");
                return response;
            }
            response = marineService.saveMarineIncidentDetails(request);
        } catch (Exception e) {
            log.error("Internal processing anomaly caught executing execution flow method: {}, trace: {}", method, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Fallback executing exception trace map logic: " + e.getLocalizedMessage());
        }
        return response;
    }

    @GetMapping("/getIncidentDetails")
    public ResponseModel getIncidentDetails(@RequestParam(required = true) Long cattleIntimationGenId) {
        String method = "getIncidentDetails";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context initialized inside /marine/getIncidentDetails for target index ID: {}", cattleIntimationGenId);
            if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Validation drop: parameter token 'marineIntimationGenId' must evaluate to an un-empty token entity reference.");
                return response;
            }
            response = marineService.getMarineIncidentDetails(cattleIntimationGenId);
        } catch (Exception e) {
            log.error("Error executing internal service routing configuration inside method: {}, error trace: {}", method, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Runtime tracking failed verification mapping: " + e.getLocalizedMessage());
        }
        return response;
    }
    
    
    @PostMapping("/savePolicyDetails")
    public ResponseModel savePolicyDetails(@RequestBody MarinePolicyApiRequestModel request) {
        ResponseModel response = new ResponseModel();
        try {
            log.info("Executing POST context request inside /marine/savePolicyDetails endpoint mapping.");
            if (request == null || request.getMetadata() == null || request.getMetadata().getCattleIntimationGenId() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Malformed layout payload: missing required context parameters.");
                return response;
            }
            response = marineService.saveMarinePolicyDetails(request);
        } catch (Exception e) {
            log.error("Error executing savePolicyDetails routing controller: {}", e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("An error occurred: " + e.getLocalizedMessage());
        }
        return response;
    }

    @GetMapping("/getAboutPolicyDetails")
    public ResponseModel getAboutPolicyDetails(@RequestParam(required = true) Long cattleIntimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            log.info("Executing GET request context inside /marine/getAboutPolicyDetails query framework.");
            if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Dynamic query parameter context error: cattleIntimationGenId is required.");
                return response;
            }
            response = marineService.getMarinePolicyDetails(cattleIntimationGenId);
        } catch (Exception e) {
            log.error("Error inside getAboutPolicyDetails controller routing trace: {}", e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Tracking operation failure: " + e.getLocalizedMessage());
        }
        return response;
    }
    

    @PostMapping("/saveJirDetails")
    public ResponseModel saveJirDetails(@RequestBody MarineJirFullRequestModel request) {
        String method = "saveJirDetails";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context received inside /marine/saveJirDetails mapping engine configuration.");
            if (request == null || request.getMetaData() == null || request.getMetaData().getCattleIntimationGenId() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Malformed payload structure validation exception: Evaluation context context dropped.");
                return response;
            }
            response = marineService.saveMarineJirDetails(request);
        } catch (Exception e) {
            log.error("Internal processing tracking failure caught inside target validation method: {}, error trace: {}", method, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Fallback executing exception trace map logic: " + e.getLocalizedMessage());
        }
        return response;
    }

    @GetMapping("/getJirDetails")
    public ResponseModel getJirDetails(@RequestParam(required = true) Long cattleIntimationGenId) {
        String method = "getJirDetails";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request transaction pipeline initialized routing context targeting /marine/getJirDetails for target ID: {}", cattleIntimationGenId);
            if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Validation drop: target evaluation parameter token 'cattleIntimationGenId' must evaluate to a valid entity key.");
                return response;
            }
            response = marineService.getMarineJirDetails(cattleIntimationGenId);
        } catch (Exception e) {
            log.error("Anomaly captured within runtime service layer routing tracking inside execution framework method: {}, stacktrace trace: {}", method, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Runtime tracking verification failed validation query structure: " + e.getLocalizedMessage());
        }
        return response;
    }
    
    //REPLICA
    @PostMapping("/replicateRequest")
    public ResponseModel replicateRequest(@RequestBody ReplicateMarineRequestModel request) {
        String method = "replicateRequest";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request received inside /marine/replicateRequest for source ID: {}", 
                    request != null ? request.getCattleIntimationGenId() : null);

            if (request == null || request.getCattleIntimationGenId() == null || request.getCreatedBy() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid parameter -- [cattleIntimationGenId, createdBy]");
                return response;
            }

            response = marineService.replicateMarineRequest(request);

        } catch (Exception e) {
            log.error("Error executing replication inside method: {}, error trace: {}", method, e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Replication processing error: " + e.getLocalizedMessage());
        }
        return response;
    }
    
    @PostMapping("/createTempReplica")
    public ResponseModel createTempReplica(@RequestBody ReplicateMarineRequestModel request) {
        String method = "createTempReplica";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Executing POST context request inside /marine/createTempReplica mapping.");
            if (request == null || request.getCattleIntimationGenId() == null || request.getCreatedBy() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid parameter -- [cattleIntimationGenId, createdBy]");
                return response;
            }
            response = marineService.createTempReplica(request);
        } catch (Exception e) {
            log.error("Error executing createTempReplica controller: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("An error occurred: " + e.getLocalizedMessage());
        }
        return response;
    }
    
    @GetMapping("/getTempReplicas")
    public ResponseModel getTempReplicas(@RequestParam(required = true) Long parentCattleIntimationGenId) {
        String method = "getTempReplicas";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Executing GET request inside /marine/getTempReplicas for parent ID: {}", parentCattleIntimationGenId);
            if (parentCattleIntimationGenId == null || parentCattleIntimationGenId == 0L) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid parameter -- parentCattleIntimationGenId");
                return response;
            }
            response = marineService.getTempReplicasByParentId(parentCattleIntimationGenId);
        } catch (Exception e) {
            log.error("Error inside getTempReplicas controller trace: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Tracking operation failure: " + e.getLocalizedMessage());
        }
        return response;
    }
    
    //kishore end
    
    
    @PostMapping("/saveMarineAssessmentDetails")
    public ResponseModel saveMarineAssessmentDetails(@RequestBody MarineAssessmentModel request) {
        String method = "saveMarineAssessmentDetails";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context received inside /marine/MarineAssessmentModel mapping configuration.");
            if (request == null || request.getMetaData() == null || request.getMetaData().getCattleIntimationGenId() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Malformed payload structure validation exception: Context parameters evaluation dropped.");
                return response;
            }
            response = marineService.saveMarineAssessmentDetails(request);
        } catch (Exception e) {
            log.error("Internal processing anomaly caught executing execution flow method: {}, trace: {}", method, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Fallback executing exception trace map logic: " + e.getLocalizedMessage());
        }
        return response;
    }

    @GetMapping("/getMarineAssessmentDetails")
    public ResponseModel getMarineAssessmentDetails(@RequestParam(required = true) Long cattleIntimationGenId) {
        String method = "getMarineAssessmentDetails";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context initialized inside /marine/getMarineAssessmentDetails for target index ID: {}", cattleIntimationGenId);
            if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Validation drop: parameter token 'marineIntimationGenId' must evaluate to an un-empty token entity reference.");
                return response;
            }
            response = marineService.getMarineAssessmentDetails(cattleIntimationGenId);
        } catch (Exception e) {
            log.error("Error executing internal service routing configuration inside method: {}, error trace: {}", method, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Runtime tracking failed verification mapping: " + e.getLocalizedMessage());
        }
        return response;
    }
    
    
    @PostMapping("/saveMarineAssessmentSheet")
    public ResponseModel saveMarineAssessmentSheet(@RequestBody MarineAssessmentSheetModel marineAssessmentSheetModel) {
    	String methodName = "saveMarineAssessmentSheet";
		ResponseModel response = new ResponseModel();
        try {
        	log.info("Request : Saving marine assessment sheet by  CattleIntimationGenId: "
					+ marineAssessmentSheetModel.getCattleIntimationGenId() + "  Method Name" + methodName
					+ " Class : " + this.getClass());
        	
        	if (marineAssessmentSheetModel.getCattleIntimationGenId() != null && marineAssessmentSheetModel.getCattleIntimationGenId() != 0L
        		&& marineAssessmentSheetModel.getCompanyGenId().trim().equals("") && marineAssessmentSheetModel.getReferenceNo().trim().equals("")	) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid parameter -- [CattleIntimationGenId,CompanyGenId,ReferenceNo]");
                return response;
            }
            response = marineService.saveMarineAssessmentSheet(marineAssessmentSheetModel);
        } catch (Exception e) {
        	log.error("Respond : An error occurred while saving marine assessment sheet by CattleIntimationGenId :  "+marineAssessmentSheetModel.getCattleIntimationGenId() +", error : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
        }
        return response;
    }
    @GetMapping("/getMarineAssessmentSheet")
    ResponseModel getMarineAssessmentSheet(@RequestParam(required = true) Long cattleIntimationGenId) {
        String methodName = "getMarineAssessmentDetails";
        ResponseModel response = new ResponseModel();
        try {
        	log.info("Request : fetching marine assessment sheet by  CattleIntimationGenId: "
					+ cattleIntimationGenId + "  Method Name" + methodName
					+ " Class : " + this.getClass());
            if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid parameter -- cattleIntimationGenId");
                return response;
            }
            response = marineService.getMarineAssessmentSheet(cattleIntimationGenId);
        } catch (Exception e) {
        	log.error("Respond : An error occurred while fetching  marine assessment sheet by CattleIntimationGenId :  "+cattleIntimationGenId +", error : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
        }
        return response;
    }
}
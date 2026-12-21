package com.misc.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.misc.model.EngineeringAssessmentModel;
import com.misc.model.EngineeringAssessmentSheetModel;
import com.misc.model.EngineeringEsrFullRequestModel;
import com.misc.model.EngineeringFieldSurveyFullRequestModel;
import com.misc.model.ReplicateMarineRequestModel;
import com.misc.model.ResponseModel;
import com.misc.service.EngineeringService;

@RestController
@RequestMapping("/engineering")
public class EngineeringController {

    private static final Logger log = LoggerFactory.getLogger(EngineeringController.class);

    @Autowired
    private EngineeringService engineeringService;
    
    //kishore start

    @PostMapping("/saveEsrDetails")
    public ResponseModel saveEsrDetails(@RequestBody EngineeringEsrFullRequestModel request) {
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context received inside /engineering/saveEsrDetails endpoint.");
            if (request == null || request.getMetaData() == null || request.getMetaData().getCattleIntimationGenId() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Malformed payload structure exception: Missing required metadata.");
                return response;
            }
            response = engineeringService.saveEngineeringEsrDetails(request);
        } catch (Exception e) {
            log.error("Error executing saveEsrDetails: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Execution exception trace: " + e.getLocalizedMessage());
        }
        return response;
    }

    @GetMapping("/getEsrDetails")
    public ResponseModel getEsrDetails(@RequestParam(required = true) Long cattleIntimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request transaction pipeline initialized targeting /engineering/getEsrDetails for target ID: {}", cattleIntimationGenId);
            if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Validation error: 'cattleIntimationGenId' must be provided.");
                return response;
            }
            response = engineeringService.getEngineeringEsrDetails(cattleIntimationGenId);
        } catch (Exception e) {
            log.error("Error executing getEsrDetails: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Runtime tracking verification failed: " + e.getLocalizedMessage());
        }
        return response;
    }
    
    
    @PostMapping("/saveEngineeringAssessmentDetails")
    public ResponseModel saveEngineeringAssessmentDetails(@RequestBody EngineeringAssessmentModel request) {
        String method = "saveEngineeringAssessmentDetails";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context received inside /engineering/saveEngineeringAssessmentDetails mapping configuration.");
            if (request == null || request.getMetaData() == null || request.getMetaData().getCattleIntimationGenId() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Malformed payload structure validation exception: Context parameters evaluation dropped.");
                return response;
            }
            response = engineeringService.saveEngineeringAssessmentDetails(request);
        } catch (Exception e) {
            log.error("Internal processing anomaly caught executing execution flow method: {}, trace: {}", method, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Fallback executing exception trace map logic: " + e.getLocalizedMessage());
        }
        return response;
    }

    @GetMapping("/getEngineeringAssessmentDetails")
    public ResponseModel getEngineeringAssessmentDetails(@RequestParam(required = true) Long cattleIntimationGenId) {
        String method = "getEngineeringAssessmentDetails";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context initialized inside /engineering/getEngineeringAssessmentDetails for target index ID: {}", cattleIntimationGenId);
            if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Validation drop: parameter token 'cattleIntimationGenId' must evaluate to an un-empty token entity reference.");
                return response;
            }
            response = engineeringService.getEngineeringAssessmentDetails(cattleIntimationGenId);
        } catch (Exception e) {
            log.error("Error executing internal service routing configuration inside method: {}, error trace: {}", method, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Runtime tracking failed verification mapping: " + e.getLocalizedMessage());
        }
        return response;
    }

    @PostMapping("/saveEngineeringAssessmentSheet")
    public ResponseModel saveEngineeringAssessmentSheet(@RequestBody EngineeringAssessmentSheetModel engineeringAssessmentSheetModel) {
        String methodName = "saveEngineeringAssessmentSheet";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request : Saving engineering assessment sheet by CattleIntimationGenId: "
                    + engineeringAssessmentSheetModel.getCattleIntimationGenId() + " Method Name " + methodName
                    + " Class : " + this.getClass());

            if (engineeringAssessmentSheetModel.getCattleIntimationGenId() != null && engineeringAssessmentSheetModel.getCattleIntimationGenId() != 0L
                    && engineeringAssessmentSheetModel.getCompanyGenId().trim().equals("") && engineeringAssessmentSheetModel.getReferenceNo().trim().equals("")) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid parameter -- [CattleIntimationGenId,CompanyGenId,ReferenceNo]");
                return response;
            }
            response = engineeringService.saveEngineeringAssessmentSheet(engineeringAssessmentSheetModel);
        } catch (Exception e) {
            log.error("Respond : An error occurred while saving engineering assessment sheet by CattleIntimationGenId : " + engineeringAssessmentSheetModel.getCattleIntimationGenId() + ", error : " + e.getMessage(),
                    " Method Name " + methodName + " Class : " + this.getClass());
            response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
            response.setMessage("Error : " + e.getLocalizedMessage());
        }
        return response;
    }

    @GetMapping("/getEngineeringAssessmentSheet")
    public ResponseModel getEngineeringAssessmentSheet(@RequestParam(required = true) Long cattleIntimationGenId) {
        String methodName = "getEngineeringAssessmentSheet";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request : fetching engineering assessment sheet by CattleIntimationGenId: "
                    + cattleIntimationGenId + " Method Name " + methodName
                    + " Class : " + this.getClass());
            if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid parameter -- cattleIntimationGenId");
                return response;
            }
            response = engineeringService.getEngineeringAssessmentSheet(cattleIntimationGenId);
        } catch (Exception e) {
            log.error("Respond : An error occurred while fetching engineering assessment sheet by CattleIntimationGenId : " + cattleIntimationGenId + ", error : " + e.getMessage(),
                    " Method Name " + methodName + " Class : " + this.getClass());
            response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
            response.setMessage("Error : " + e.getLocalizedMessage());
        }
        return response;
    }
    
    @PostMapping("/saveFieldSurveyDetails")
    public ResponseModel saveFieldSurveyDetails(@RequestBody EngineeringFieldSurveyFullRequestModel request) {
        String method = "saveFieldSurveyDetails";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context received inside /engineering/{} mapping configuration.", method);
            if (request == null || request.getMetaData() == null || request.getMetaData().getCattleIntimationGenId() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Malformed payload structure exception: Missing required metadata.");
                return response;
            }
            response = engineeringService.saveEngineeringFieldSurveyDetails(request);
        } catch (Exception e) {
            log.error("Internal processing anomaly caught executing flow method: {}, trace: {}", method, e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Execution exception trace: " + e.getLocalizedMessage());
        }
        return response;
    }

    @GetMapping("/getFieldSurveyDetails")
    public ResponseModel getFieldSurveyDetails(@RequestParam(required = true) Long cattleIntimationGenId) {
        String method = "getFieldSurveyDetails";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context initialized inside /engineering/{} for target ID: {}", method, cattleIntimationGenId);
            if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Validation error: 'cattleIntimationGenId' must be provided.");
                return response;
            }
            response = engineeringService.getEngineeringFieldSurveyDetails(cattleIntimationGenId);
        } catch (Exception e) {
            log.error("Error executing internal service routing in method: {}, trace: {}", method, e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Runtime tracking verification failed: " + e.getLocalizedMessage());
        }
        return response;
    }
    
    
    @PostMapping("/replicateEngineeringRequest")
    public ResponseModel replicateEngineeringRequest(@RequestBody ReplicateMarineRequestModel request) {
        String method = "replicateEngineeringRequest";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context received inside /engineering/{} mapping configuration.", method);
            if (request == null ||
            	    request.getCattleIntimationGenId() == null ||
            	    request.getCreatedBy() == null ||
            	    request.getTempRefGenId() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Malformed payload structure exception: Missing cattleIntimationGenId or createdBy.");
                return response;
            }
            response = engineeringService.replicateEngineeringRequest(request);
        } catch (Exception e) {
            log.error("Internal processing anomaly caught executing flow method: {}, trace: {}", method, e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Execution exception trace: " + e.getLocalizedMessage());
        }
        return response;
    }
    //kishore end
    //abhi start
    @PostMapping("/createTempReplica")
    public ResponseModel createTempReplica(@RequestBody ReplicateMarineRequestModel request) {
        ResponseModel response = new ResponseModel();

        try {
            log.info("Request received inside /engineering/createTempReplica");

            if (request == null ||
                request.getCattleIntimationGenId() == null ||
                request.getCreatedBy() == null) {

                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Missing cattleIntimationGenId or createdBy.");
                return response;
            }

            response = engineeringService.createTempReplica(request);

        } catch (Exception e) {
            log.error("Error executing createTempReplica: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Error: " + e.getLocalizedMessage());
        }

        return response;
    }

    @GetMapping("/getTempReplicas")
    public ResponseModel getTempReplicas(
            @RequestParam(required = true) Long parentCattleIntimationGenId) {

        ResponseModel response = new ResponseModel();

        try {
            log.info("Request received inside /engineering/getTempReplicas for parent ID: {}",
                    parentCattleIntimationGenId);

            if (parentCattleIntimationGenId == null || parentCattleIntimationGenId == 0L) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("parentCattleIntimationGenId must be provided.");
                return response;
            }

            response = engineeringService.getTempReplicasByParentId(parentCattleIntimationGenId);

        } catch (Exception e) {
            log.error("Error executing getTempReplicas: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Error: " + e.getLocalizedMessage());
        }

        return response;
    }
    //abhi end
}
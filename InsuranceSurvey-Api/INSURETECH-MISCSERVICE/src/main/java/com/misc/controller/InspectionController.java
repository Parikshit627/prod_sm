package com.misc.controller;

import java.util.List;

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

import com.misc.model.InspectionCardMasterModel;
import com.misc.model.InspectionDetailModel;
import com.misc.model.InspectionValuationModel;
import com.misc.model.InspectionFullSheetModel;
import com.misc.model.ResponseModel;
import com.misc.service.InspectionService;

@RestController
@RequestMapping("/inspection")
public class InspectionController {

	Logger log = LoggerFactory.getLogger(CattleController.class);

	@Autowired
	InspectionService inspectionService;
	
	@PostMapping("/saveInspectionDetails")
	public ResponseModel saveInspectionDetails(
			@RequestBody InspectionDetailModel inspectionDetailModel) {
		String methodName = "saveInspectionDetails";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Saving Inspection Detailsdetails by  CreatedBy: "
					+ inspectionDetailModel.getMetaData().getCreatedBy() + "  Method Name" + methodName
					+ " Class : " + this.getClass());

			if (inspectionDetailModel.getMetaData().getCompanyGenId() == null
					|| (inspectionDetailModel.getMetaData().getCompanyGenId()).equalsIgnoreCase("")) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : companyGenId");

				log.info("Response : Invalid companyGenId" + "  Method Name" + methodName + " Class : "
						+ this.getClass());

			} else {
				response = inspectionService.saveInspectionDetails(inspectionDetailModel);
			}

		} catch (Exception e) {
			log.error("Response : An error occurred while Saving Inspection Details   " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@GetMapping("/getInspectionDetails")
	public ResponseModel getInspectionDetails(@RequestParam(required = false) Long InspectionGenId,
			@RequestParam(required = false) String referenceNo) {
		String methodName = "getInspectionDetails";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Finding Inspection Details  by  InspectionGenId : " + InspectionGenId
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			if ((InspectionGenId == null || InspectionGenId == 0L)
					&& (referenceNo == null || referenceNo.equalsIgnoreCase(""))) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter ");

				log.info("Response : Invalid parameter - InspectionGenId : " + InspectionGenId
						+ ",referenceNo : " + referenceNo + "  Method Name" + methodName + " Class : "
						+ this.getClass());

			} else {
				response = inspectionService.getInspectionDetails(InspectionGenId, referenceNo);
			}

		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching Inspection Details  by  InspectionGenId " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}
	
	
	//kishore start
	@PostMapping("/saveInspectionSheet")
    public ResponseModel saveInspectionSheet(@RequestBody InspectionFullSheetModel request) {
        String method = "saveInspectionSheet";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context received inside /inspection/saveInspectionSheet runtime execution pipeline.");
            if (request == null || request.getInspectionGenId() == null || request.getCardType() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Malformed request payload drop: missing index keys configuration.");
                return response;
            }
            response = inspectionService.saveMarineInspectionSheet(request);
        } catch (Exception e) {
            log.error("Internal transaction mapping error caught inside handler execution: {}, trace description: {}", method, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Fallback processing pipeline logic failure tracking: " + e.getLocalizedMessage());
        }
        return response;
    }

    @GetMapping("/getInspectionSheet")
    public ResponseModel getInspectionSheet(
            @RequestParam(required = true) Long inspectionGenId,
            @RequestParam(required = true) String cardType) {
        String method = "getInspectionSheet";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Routing query criteria context targeting dynamic values inside /inspection/getInspectionSheet for ID: {} and Type: {}", inspectionGenId, cardType);
            if (inspectionGenId  == null || cardType == null || cardType.trim().isEmpty()) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Query verification drop: dynamic variables cannot evaluate null.");
                return response;
            }
            response = inspectionService.getMarineInspectionSheet(inspectionGenId , cardType);
        } catch (Exception e) {
            log.error("Anomaly captured pulling data sequences loop maps inside framework architecture: {}, exception stack: {}", method, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Service operational layer structural verification crash: " + e.getLocalizedMessage());
        }
        return response;
    }
    
    @GetMapping("/inspectionMasterGetCard")
    public ResponseModel getInspectionMaster(@RequestParam(required = true) String cardType) {
        String method = "getInspectionMaster";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Routing query criteria context targeting dynamic values inside /inspection/inspectionMaster/getByCardType for Type: {}", cardType);
            if (cardType == null || cardType.trim().isEmpty()) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Query verification drop: dynamic variables cannot evaluate null.");
                return response;
            }
            response = inspectionService.getInspectionMasterByCardType(cardType);
        } catch (Exception e) {
            log.error("Anomaly captured pulling data sequences loop maps inside framework architecture: {}, exception stack: {}", method, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Service operational layer structural verification crash: " + e.getLocalizedMessage());
        }
        return response;
    }

    @PostMapping("/inspectionMasterSave")
    public ResponseModel saveMaster(@RequestBody InspectionCardMasterModel request) {
        String method = "saveMaster";
        ResponseModel response = new ResponseModel();
        try {
            log.info("Request context received inside /inspection/inspectionMaster/save runtime execution pipeline.");
            if (request == null || request.getCardName() == null || request.getCardType() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Malformed request payload drop: missing index keys configuration.");
                return response;
            }
            response = inspectionService.saveInspectionMaster(request);
        } catch (Exception e) {
            log.error("Internal transaction mapping error caught inside handler execution: {}, trace description: {}", method, e.getMessage());
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Fallback processing pipeline logic failure tracking: " + e.getLocalizedMessage());
        }
        return response;
    }
    
    
    //aayush start
    @GetMapping("/getInspectionDashboardData")
public ResponseModel getInspectionDashboardData(
        @RequestParam String companyRegGenId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size) {

    String methodName = "getInspectionDashboardData";
    ResponseModel response = new ResponseModel();

    try {

        log.info("Request : Finding Inspection dashboard data by companyRegGenId : {} Method Name : {} Class : {}",
                companyRegGenId, methodName, this.getClass());

        if (companyRegGenId != null && !companyRegGenId.isBlank()) {

            response = inspectionService.getInspectionDashboardData(companyRegGenId, page, size);

        } else {

            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Invalid companyRegGenId");

            log.info("Request : Invalid companyRegGenId : {} Method Name : {} Class : {}",
                    companyRegGenId, methodName, this.getClass());
        }

    } catch (Exception e) {

        log.error("Respond : An error occurred while finding inspection dashboard data, error : {} Method Name : {} Class : {}",
                e.getMessage(), methodName, this.getClass());

        response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
        response.setMessage("Error : " + e.getLocalizedMessage());
    }

    return response;
}
    
    @PostMapping("/saveInspectionEvaluation")
	public ResponseModel saveInspectionEvaluation(@RequestBody InspectionValuationModel request) {
		String methodName = "saveInspectionEvaluation";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Saving Inspection Evaluation for ID: " + request.getMetaData().getInspectionGenId());

			if (request.getMetaData().getInspectionGenId() == null
					|| request.getMetaData().getInspectionGenId() == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : InspectionGenId");
			} else {
				response = inspectionService.saveInspectionEvaluation(request);
			}
		} catch (Exception e) {
			log.error("Response error in " + methodName + ": " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@GetMapping("/getInspectionEvaluation")
	public ResponseModel getInspectionEvaluation(@RequestParam(required = false) Long inspectionGenId) {
		String methodName = "getAboutClaim";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Finding Inspection Evaluation  by ID: " + inspectionGenId);

			if (inspectionGenId == null || inspectionGenId == 0L) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter : InspectionGenId");
			} else {
				response = inspectionService.getInspectionEvaluation(inspectionGenId);
			}
		} catch (Exception e) {
			log.error("Respond error in " + methodName + ": " + e.getMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}
}

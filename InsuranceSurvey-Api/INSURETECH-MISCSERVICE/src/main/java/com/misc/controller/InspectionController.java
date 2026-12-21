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

import com.misc.model.ExpressInspectionMasterModel;
import com.misc.model.ExpressInspectionSheetModel;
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
    
 // EXPRESS AUTOMOBILE - START kishore 03-12-2026

    @GetMapping("/getExpressInspectionMaster")
    public ResponseModel getExpressInspectionMaster(
            @RequestParam(required = true) String cardType,
            @RequestParam(required = true) String companyGenId) {

        String method = "getExpressInspectionMaster";
        ResponseModel response = new ResponseModel();

        try {
            log.info(
                    "Request: Fetching Express inspection master. Method: {}, CardType: {}, CompanyGenId: {}",
                    method, cardType, companyGenId
            );

            if (cardType == null || cardType.trim().isEmpty()
                    || companyGenId == null || companyGenId.trim().isEmpty()) {

                log.warn(
                        "Validation failed in {}. CardType or CompanyGenId is missing.",
                        method
                );

                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid cardType or companyGenId");
                return response;
            }

            response = inspectionService.getExpressInspectionMaster(
                    cardType.trim(), companyGenId.trim()
            );

            log.info(
                    "Response: Express inspection master fetch completed. Method: {}, CardType: {}, CompanyGenId: {}, Status: {}",
                    method, cardType, companyGenId, response.getHttpStatus()
            );

        } catch (Exception e) {
            log.error(
                    "Error occurred in {} while fetching Express inspection master. CardType: {}, CompanyGenId: {}",
                    method, cardType, companyGenId, e
            );

            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Error fetching Express inspection master: " + e.getLocalizedMessage());
        }

        return response;
    }


    @PostMapping("/saveExpressInspectionMaster")
    public ResponseModel saveExpressInspectionMaster(
            @RequestBody ExpressInspectionMasterModel request) {

        String method = "saveExpressInspectionMaster";
        ResponseModel response = new ResponseModel();

        try {
            log.info(
                    "Request: Saving Express inspection master. Method: {}, CardType: {}, CompanyGenId: {}",
                    method,
                    request != null ? request.getCardType() : null,
                    request != null ? request.getCompanyGenId() : null
            );

            if (request == null
                    || request.getCardType() == null
                    || request.getCardType().trim().isEmpty()
                    || request.getCompanyGenId() == null
                    || request.getCompanyGenId().trim().isEmpty()) {

                log.warn("Validation failed in {}. Invalid Express master request.", method);

                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid Express inspection master request");
                return response;
            }

            response = inspectionService.saveExpressInspectionMaster(request);

            log.info(
                    "Response: Express inspection master save completed. Method: {}, CardType: {}, CompanyGenId: {}, Status: {}",
                    method,
                    request.getCardType(),
                    request.getCompanyGenId(),
                    response.getHttpStatus()
            );

        } catch (Exception e) {
            log.error(
                    "Error occurred in {} while saving Express inspection master. CardType: {}, CompanyGenId: {}",
                    method,
                    request != null ? request.getCardType() : null,
                    request != null ? request.getCompanyGenId() : null,
                    e
            );

            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Error saving Express inspection master: " + e.getLocalizedMessage());
        }

        return response;
    }


    @GetMapping("/getExpressInspectionSheet")
    public ResponseModel getExpressInspectionSheet(
            @RequestParam(required = true) Long inspectionGenId,
            @RequestParam(required = true) String cardType,
            @RequestParam(required = true) String companyGenId) {

        String method = "getExpressInspectionSheet";
        ResponseModel response = new ResponseModel();

        try {
            log.info(
                    "Request: Fetching Express inspection sheet. Method: {}, InspectionGenId: {}, CardType: {}, CompanyGenId: {}",
                    method, inspectionGenId, cardType, companyGenId
            );

            if (inspectionGenId == null || inspectionGenId <= 0
                    || cardType == null || cardType.trim().isEmpty()
                    || companyGenId == null || companyGenId.trim().isEmpty()) {

                log.warn(
                        "Validation failed in {}. Invalid InspectionGenId, CardType or CompanyGenId.",
                        method
                );

                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid Express inspection sheet request parameters");
                return response;
            }

            response = inspectionService.getExpressInspectionSheet(
                    inspectionGenId, cardType.trim(), companyGenId.trim()
            );

            log.info(
                    "Response: Express inspection sheet fetch completed. Method: {}, InspectionGenId: {}, CardType: {}, CompanyGenId: {}, Status: {}",
                    method, inspectionGenId, cardType, companyGenId, response.getHttpStatus()
            );

        } catch (Exception e) {
            log.error(
                    "Error occurred in {} while fetching Express inspection sheet. InspectionGenId: {}, CardType: {}, CompanyGenId: {}",
                    method, inspectionGenId, cardType, companyGenId, e
            );

            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Error fetching Express inspection sheet: " + e.getLocalizedMessage());
        }

        return response;
    }


    @PostMapping("/saveExpressInspectionSheet")
    public ResponseModel saveExpressInspectionSheet(
            @RequestBody ExpressInspectionSheetModel request) {

        String method = "saveExpressInspectionSheet";
        ResponseModel response = new ResponseModel();

        try {
            log.info(
                    "Request: Saving Express inspection sheet. Method: {}, InspectionGenId: {}, CardType: {}, CompanyGenId: {}",
                    method,
                    request != null ? request.getInspectionGenId() : null,
                    request != null ? request.getCardType() : null,
                    request != null ? request.getCompanyGenId() : null
            );

            if (request == null
                    || request.getInspectionGenId() == null
                    || request.getInspectionGenId() <= 0
                    || request.getCardType() == null
                    || request.getCardType().trim().isEmpty()
                    || request.getCompanyGenId() == null
                    || request.getCompanyGenId().trim().isEmpty()) {

                log.warn(
                        "Validation failed in {}. Invalid Express inspection sheet payload.",
                        method
                );

                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid Express inspection sheet request");
                return response;
            }

            response = inspectionService.saveExpressInspectionSheet(request);

            log.info(
                    "Response: Express inspection sheet save completed. Method: {}, InspectionGenId: {}, CardType: {}, CompanyGenId: {}, Status: {}",
                    method,
                    request.getInspectionGenId(),
                    request.getCardType(),
                    request.getCompanyGenId(),
                    response.getHttpStatus()
            );

        } catch (Exception e) {
            log.error(
                    "Error occurred in {} while saving Express inspection sheet. InspectionGenId: {}, CardType: {}, CompanyGenId: {}",
                    method,
                    request != null ? request.getInspectionGenId() : null,
                    request != null ? request.getCardType() : null,
                    request != null ? request.getCompanyGenId() : null,
                    e
            );

            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Error saving Express inspection sheet: " + e.getLocalizedMessage());
        }

        return response;
    }

    // EXPRESS AUTOMOBILE - END kishore 03-12-2026
    
  //kishore start 09/12/2026
	
  	@PostMapping("/updateInspectionStatus")
  	public ResponseModel updateInspectionStatus(
  	        @RequestParam(required = false) Long inspectionGenId,
  	        @RequestParam(required = false) String referenceNo,
  	        @RequestParam(defaultValue = "26") Integer status,
  	        @RequestParam(required = false) String updatedBy) {
  	    String methodName = "updateInspectionStatus";
  	    ResponseModel response = new ResponseModel();
  	    try {
  	        if ((inspectionGenId == null || inspectionGenId == 0L)
  	                && (referenceNo == null || referenceNo.trim().isEmpty())) {
  	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
  	            response.setMessage("inspectionGenId or referenceNo is required");
  	            return response;
  	        }
  	        response = inspectionService.updateInspectionStatus(inspectionGenId, referenceNo, status, updatedBy);
  	    } catch (Exception e) {
  	        log.error("Error in {} : {}", methodName, e.getMessage(), e);
  	        response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
  	        response.setMessage("Error : " + e.getLocalizedMessage());
  	    }
  	    return response;
  	}
  	
  	@PostMapping(value = "/saveInspectionReport", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  	public ResponseModel saveInspectionReport(
  	        @RequestParam("file") MultipartFile file,
  	        @RequestParam("inspectionGenId") Long inspectionGenId,
  	        @RequestParam(value = "docName", defaultValue = "Invoice_report") String docName) {
  	    String methodName = "saveInspectionReport";
  	    ResponseModel response = new ResponseModel();
  	    try {
  	        log.info("Request : Saving Inspection Report for inspectionGenId : {}, docName : {} | Method Name : {} | Class : {}",
  	                inspectionGenId, docName, methodName, this.getClass());

  	        response = inspectionService.saveInspectionReport(file, inspectionGenId, docName);

  	        log.info("Response : Completed saveInspectionReport for inspectionGenId : {} with status : {} | Method Name : {} | Class : {}",
  	                inspectionGenId, response.getHttpStatus(), methodName, this.getClass());
  	    } catch (Exception e) {
  	        log.error("Error in {} for inspectionGenId : {} | Message : {} | Class : {}",
  	                methodName, inspectionGenId, e.getMessage(), this.getClass(), e);
  	        response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
  	        response.setMessage("Error : " + e.getLocalizedMessage());
  	    }
  	    return response;
  	}
  	
  	//kishore end
  	
  	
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

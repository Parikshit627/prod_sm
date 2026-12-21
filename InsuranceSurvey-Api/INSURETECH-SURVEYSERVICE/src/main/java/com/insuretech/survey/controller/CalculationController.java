package com.insuretech.survey.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.insuretech.survey.model.DashboardStatusmodel;
import com.insuretech.survey.model.MetalCalculationModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.model.SaveCustomFieldsModel;
import com.insuretech.survey.model.TotalLossModel;
import com.insuretech.survey.service.CalculationService;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/calc")
public class CalculationController {

	@Autowired
	CalculationService calculationService;

	@GetMapping("/getDepreciation")
	public ResponseModel Calculation(@RequestParam(required = false) String metalCode,
			@RequestParam(required = false) BigDecimal amount,
			@RequestParam(required = false) Integer depreciationPercent, @RequestParam(required = false) Integer gst,
			@RequestParam(required = false) String companyGenId, @RequestParam(required = false) Long insurenceGenId) {
		return calculationService.calculateMaterialType(metalCode, amount, depreciationPercent, gst, companyGenId,
				insurenceGenId);
	}

	@GetMapping("/getLabourCalculation")
	public ResponseModel getLabourCalculation(@RequestParam(required = false) Long paintEstmate,
			@RequestParam(required = false) Integer lessPaintPercent,
			@RequestParam(required = false) Long replaceAmount, @RequestParam(required = false) Long repairAmount,
			@RequestParam(required = false) Integer labourPercent) {
		return calculationService.calculateLabourCalculation(paintEstmate, lessPaintPercent, replaceAmount,
				repairAmount, labourPercent);
	}

	@GetMapping("/getpannelcalculation")
	public ResponseModel getpannelcalculation(@RequestParam String companyGenId, @RequestParam Long insurenceGenId) {
		String methodName = "saveDefineDataDetails";
		try {
			log.info("Request : Fetching wurvey wizard data,  " + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			return calculationService.getpannelcalculation(companyGenId, insurenceGenId);

		} catch (Exception e) {
			log.error("An error occurred while fetching survey wizard", e);
			return null;
		}
	}

	@PostMapping("/saveMetalAllowDepGst")
	public ResponseModel saveMetalAllowDepGst(@RequestBody MetalCalculationModel metalModel) {
		String methodName = "saveMetalAllowDepGst";
		// TODO: process POST request
		try {
			log.info("Request : Fetching wurvey wizard data,  " + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			return calculationService.getpannelcalculation(metalModel);

		} catch (Exception e) {
			log.error("An error occurred while fetching survey wizard", e);
			return null;
		}
	}

//	Change -- Aman -- Start
	@GetMapping("/dashboardRequestStatus")
	public ResponseModel dashboardRequestStatus(@RequestParam String userLoginId,
			@RequestParam(required = false) String companyRegGenId, @RequestParam List<String> roleId,
			@RequestParam String branchId) {
		String methodName = "dashboardRequestStatus";
		try {
			log.info("Request : Finding All Dashboard data for LoginId: " + userLoginId + " And companyRegGenId: "
					+ companyRegGenId + " and role Id: " + roleId + " and branchId: " + branchId + "  Method Name"
					+ methodName + " Class : " + this.getClass());

			return calculationService.dashboardRequestStatus(userLoginId, companyRegGenId, roleId, branchId);

		} catch (Exception e) {
			log.error("An error occurred while Finding All Dashboard data for dashboardRequestStatus: ", e);
			return null;
		}
	}
//	Change -- Aman -- End

	@GetMapping("/dashboardRequestStatusEmail")
	public DashboardStatusmodel dashboardRequestStatusEmail(@RequestParam(required = false) String email) {
		try {

			return calculationService.dashboardRequestStatusEmail(email);

		} catch (Exception e) {
			log.error("An error occurred while fetching survey wizard", e);
			return null;
		}
	}

	@GetMapping("/Find/FindCalculationTotalAssessmentPro")
	public ResponseModel FindCalculationTotalAssessmentPro(@RequestParam String companyGenId,
			@RequestParam Long insurenceGenId) {
		String methodName = "FindCalculationTotalAssessmentPro";
		try {
			log.info("Request received → Method: {}, Class: {}, companyGenId: {}, insurenceGenId: {}", methodName,
					this.getClass().getSimpleName(), companyGenId, insurenceGenId);

			return calculationService.FindCalculationTotalAssessmentPro(companyGenId, insurenceGenId);

		} catch (Exception e) {
			log.error("Error in method: {}, Class: {}", methodName, this.getClass().getSimpleName(), e);
			return null;
		}
	}

	@GetMapping("/Find/CalculationLabourTotalAssessmentPro")
	public ResponseModel CalculationLabourTotalAssessmentPro(@RequestParam String companyGenId,
			@RequestParam Long insurenceGenId) {
		String methodName = "CalculationLabourTotalAssessmentPro";
		try {
			log.info("Request received → Method: {}, Class: {}, companyGenId: {}, insurenceGenId: {}", methodName,
					this.getClass().getSimpleName(), companyGenId, insurenceGenId);

			return calculationService.CalculationLabourTotalAssessmentPro(companyGenId, insurenceGenId);

		} catch (Exception e) {
			log.error("Error in method: {}, Class: {}", methodName, this.getClass().getSimpleName(), e);
			return null;
		}
	}

	@GetMapping("/fetchMaterialType")
	public ResponseModel fetchMaterialType(@RequestParam String companyGenId, @RequestParam Long insurenceGenId) {
		String methodName = "fetchMaterialType";
		ResponseModel model = new ResponseModel();
		try {
			log.info("Request : Finding All Meterial Type dep by insurenceGenId : " + insurenceGenId + " And companyRegGenId: "
					+ companyGenId + "  Method Name" + methodName + " Class : " + this.getClass());

			if(companyGenId==null || companyGenId.isBlank() || companyGenId.isEmpty() || insurenceGenId==null || insurenceGenId==0L) {
				log.info("Request : Invalid parameter insurenceGenId : " + insurenceGenId + " And companyRegGenId: "
						+ companyGenId + "  Method Name" + methodName + " Class : " + this.getClass());
				
				model.setMessage("Invalid parameter");
				model.setHttpStatus(HttpStatus.BAD_REQUEST);
				return model;
			}
			
			return calculationService.fetchMaterialType(companyGenId, insurenceGenId);

		} catch (Exception e) {
			log.error("An error occurred while Finding All Dashboard data for dashboardRequestStatus: ", e);
			return null;
		}
	}
	
	
	//chnges aayush start 24/9/2026
		
	
	@PostMapping("/saveTotalLoss")
	public ResponseModel saveTotalLoss(@RequestBody TotalLossModel model) {

	    String methodName = "saveTotalLoss";

	    try {

	        log.info("Request : Saving Total Loss, Method Name: {} Class: {}",
	                methodName, this.getClass());

	        return calculationService.saveTotalLoss(model);

	    } catch (Exception e) {

	        log.error("Error while saving Total Loss", e);

	        ResponseModel response = new ResponseModel();
	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error while saving Total Loss");

	        return response;
	    }
	}
	
	@GetMapping("/getTotalLoss")
	public ResponseModel getTotalLoss(@RequestParam String referenceNo) {

	    String methodName = "getTotalLoss";

	    try {

	        log.info("Request : Getting Total Loss for referenceNo: {}, Method Name: {}",
	                referenceNo, methodName);

	        return calculationService.getTotalLoss(referenceNo);

	    } catch (Exception e) {

	        log.error("Error while fetching Total Loss", e);

	        ResponseModel response = new ResponseModel();
	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error while fetching Total Loss");

	        return response;
	    }
	}
	
	@PostMapping("/deleteTotalLoss")
	public ResponseModel deleteTotalLoss(@RequestParam String referenceNo) {

	    String methodName = "deleteTotalLoss";

	    try {

	        log.info(
	                "Request : Deleting Total Loss for referenceNo: {}, Method Name: {}",
	                referenceNo,
	                methodName
	        );

	        return calculationService.deleteTotalLoss(referenceNo);

	    } catch (Exception e) {

	        log.error("Error while deleting Total Loss", e);

	        ResponseModel response = new ResponseModel();
	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error while deleting Total Loss");

	        return response;
	    }
	}
		//chnges aayush end
	

@GetMapping("/getTotalLossRecommendationTemplate")
public ResponseModel getTotalLossRecommendationTemplate() {

    String methodName = "getTotalLossRecommendationTemplate";

    try {

        log.info(
            "Request: Fetching active Total Loss Recommendation Template, Method: {}",
            methodName
        );

        return calculationService
                .getActiveTotalLossRecommendationTemplate();

    } catch (Exception e) {

        log.error(
            "Error while fetching recommendation template",
            e
        );

        ResponseModel response = new ResponseModel();
        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        response.setMessage(
            "Error while fetching recommendation template"
        );

        return response;
    }
}


@PostMapping("/saveTotalLossCustomFields")
public ResponseModel saveTotalLossCustomFields(
        @RequestBody SaveCustomFieldsModel model) {

    return calculationService.saveTotalLossCustomFields(model);
}

@GetMapping("/getTotalLossCustomFields")
public ResponseModel getTotalLossCustomFields(
        @RequestParam String referenceNo) {

    return calculationService.getTotalLossCustomFields(referenceNo);
}

@PostMapping("/deleteTotalLossCustomFields")
public ResponseModel deleteAllTotalLossCustomFields(
        @RequestParam String referenceNo) {

    return calculationService.deleteAllTotalLossCustomFields(referenceNo);
}


@PostMapping("/deleteTotalLossCustomField")
public ResponseModel deleteSingleTotalLossCustomField(
        @RequestParam Long customFieldId) {

    return calculationService.deleteSingleTotalLossCustomField(customFieldId);
}

//	Change -- Aayush -- Start
	@GetMapping("/insurerDashboardRequestStatus")
	public ResponseModel insurerDashboardRequestStatus(
	        @RequestParam String userLoginId,
	        @RequestParam(required = false) String companyRegGenId,
	        @RequestParam List<String> roleId,
	        @RequestParam String branchId,
	        @RequestParam String fullName,
	        @RequestParam(required = false) List<String> assignedCompanyGenIds,
	        @RequestParam(required = false) String selectedCompanyGenId) {

	    try {
	        return calculationService.insurerDashboardRequestStatus(
	                userLoginId,
	                companyRegGenId,
	                roleId,
	                branchId,
	                fullName,
	                assignedCompanyGenIds,
	                selectedCompanyGenId
	        );
	    } catch (Exception e) {
	        log.error("Error in insurerDashboardRequestStatus", e);
	        return null;
	    }
	}
//	Change -- Aaayush -- End
}

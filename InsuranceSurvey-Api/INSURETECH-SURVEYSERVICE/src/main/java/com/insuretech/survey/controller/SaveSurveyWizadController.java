package com.insuretech.survey.controller;

import java.util.List;

import org.apache.hc.core5.http.HttpStatus;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.insuretech.survey.model.CalculationLabourAssessmentProModel;
import com.insuretech.survey.model.CalculationPartAssessmentProModel;
import com.insuretech.survey.model.ConclusionAssessmentProModel;
import com.insuretech.survey.model.FinalSubmissionRequest;
import com.insuretech.survey.model.ILAModel;
import com.insuretech.survey.model.LabourAssessmentProJson;
import com.insuretech.survey.model.PartsAssessmentProJson;
import com.insuretech.survey.model.PhotoWizardModel;
import com.insuretech.survey.model.RIReportModel;
import com.insuretech.survey.model.ReportDocumentUploadModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.model.SurveyWizardModel;
import com.insuretech.survey.model.WorkflowModel;
import com.insuretech.survey.model.WorkshopPartsResponseModel;
import com.insuretech.survey.service.SaveSurveyWizadService;
import com.insuretech.survey.serviceImpl.SaveSurveyWizadServiceImp;
//@CrossOrigin
@RestController
@RequestMapping("/surveyWizad")
public class SaveSurveyWizadController {
	
	Logger log = LoggerFactory.getLogger(SaveSurveyWizadController.class);
	
	@Autowired
	SaveSurveyWizadServiceImp service;
	
//	Chagne -- Aman -- Start
	@Autowired
	SaveSurveyWizadService saveSurveyWizadService;
//	Chagne -- Aman -- End
	
	@PostMapping("/saveSurveyWizadDetails")
	public ResponseModel saveSurveyWizad(@RequestBody SurveyWizardModel surveyWizardModel) {
		String methodName = "saveDefineDataDetails";
		try {
			log.info("Request : Saving Survey Wizad,  " + "  Method Name" + methodName + " Class : " + this.getClass());

			return service.saveSurveyWizad(surveyWizardModel);

		} catch (Exception e) {
			log.error("An error occurred while Saving Saving Survey Wizad", e);
			return null;
		}
	}
	
	@GetMapping("/getSurveyWizadDetails")
	public ResponseModel getSurveyWizad(@RequestParam String companyGenId,@RequestParam Long insurenceGenId,@RequestParam String workedByUserId){
		String methodName = "saveDefineDataDetails";
		try {
			log.info("Request : Fetching wurvey wizard data,  " + "  Method Name" + methodName + " Class : " + this.getClass());

			return service.getSurveyWizad(companyGenId,insurenceGenId,workedByUserId);

		} catch (Exception e) {
			log.error("An error occurred while fetching survey wizard", e);
			return null;
		}
	}
	
	@PostMapping("/finalDocumentSubmission")
	public ResponseModel finalDocumentSubmission(@RequestBody FinalSubmissionRequest finalSubmissionRequest) {
		String methodName = "finalDocumentSubmission";
		ResponseModel model = new ResponseModel();
		try {
			if (finalSubmissionRequest.getInsurenceGenId() == null || finalSubmissionRequest.getInsurenceGenId() == 0L) {
				log.info("Response : Invalid InsuranceGenId " + "  Method Name" + methodName + " Class : " + this.getClass());

				model.setHttpStatus(HttpStatus.SC_BAD_REQUEST);
				model.setMessage("Invalid InsuranceGenId");
				return model;
			}
			
			
			log.info("Request : Saving Survey Wizad,  " + "  Method Name" + methodName + " Class : " + this.getClass());
			return service.finalDocumentSubmmsion(finalSubmissionRequest);

		} catch (Exception e) {
			log.error("An error occurred while Saving finalDocumentSubmission", e);
			return null;
		}
	}
	
//	Change -- Aman -- Start -- 08-09-2025
	@GetMapping("/finalDocumentView")
	public ResponseModel finalDocumentView(@RequestParam (required = false) String companyGenId, @RequestParam  Long insurenceGenId,@RequestParam String vehicleNumber, @RequestParam String requestFor){
		String methodName = "finalDocumentView";
		try {
			log.info("Request : Fetching wurvey wizard data,  " + "  Method Name" + methodName + " Class : " + this.getClass());

			return service.finalDocumentView(companyGenId ,insurenceGenId,vehicleNumber,requestFor);

		} catch (Exception e) {
			log.error("An error occurred while fetching survey wizard", e);
			return null;
		}
	}
//	Change -- Aman -- Start -- 08-09-2025
	

	@DeleteMapping("/deleteAssemblyAndLabour")
	public ResponseModel deleteAssemblyAndLabour(@RequestParam List<Long> idList, @RequestParam Long insurenceGenId) {
		String methodName = "deleteAssemblyAndLabour";
		ResponseModel model = new ResponseModel();
		try {
			
			if(insurenceGenId==0l || idList==null || idList.isEmpty()) {
				log.info("Response : Invalid Parameter" + "  Method Name" + methodName + " Class : " + this.getClass());
				model.setMessage("Invalid Parameter");
				model.setHttpStatus(HttpStatus.SC_BAD_REQUEST);
				return model;
			}
	    return service.deleteAssemblyAndLabourEntry(idList, insurenceGenId);

		} catch (Exception e) {
			log.error("An error occurred while deleteAssemblyAndLabour", e);
			return null;
		}
	    
	}



	
	
	@PostMapping("/reportDocumentsUpload")
	public ResponseModel reportDocumentsUpload(@RequestBody ReportDocumentUploadModel reportDocumentUpload) {
	    String methodName = "reportDocumentsUpload";
	    try {
	        log.info("Request : Saving Survey Wizard Report Document Upload, Method Name: " + methodName + " Class: " + this.getClass());
	        return service.reportDocumentsUpload(reportDocumentUpload);
	    } catch (Exception e) {
	        log.error("An error occurred while saving reportDocumentsUpload", e);
	        
	        // Creating a custom error response model
	        ResponseModel errorResponse = new ResponseModel();
	        errorResponse.setHttpStatus("ERROR");
	        errorResponse.setMessage("An error occurred while processing the document upload. Please try again later.");
	        errorResponse.setMessage(e.getMessage());  // Optionally include the exception message for debugging
	        
	        return errorResponse;
	    }
	}

	
//	Change -- Aman -- Start
	@GetMapping("/getVehicleDetailsBeforeLogin")
	public ResponseModel getVehicleDetailsBeforeLogin(@RequestParam(required = false) String vehicleNo, @RequestParam(required = false) String refId) {

		try {
			log.error("Successfully getting the Vehicle Details");
			return service.getVehicleDetailsBeforeLogin(vehicleNo,refId);
//			Change -- Aman -- End
			
		} catch (Exception e) {
			log.error("An error occurred while getting  get Vehicle Details", e);
			 ResponseModel errorResponse = new ResponseModel();

		        errorResponse.setHttpStatus("ERROR");
		        errorResponse.setMessage("An error occurred while processing the get Vehicle Details. Please try again later.");
		        errorResponse.setMessage(e.getMessage());  // Optionally include the exception message for debugging
		        return errorResponse;
		}
	}
	
	@GetMapping("/getVehicleDetailsBeforeLog")
	public ResponseModel getVehicleDetailsBeforeLogin(@RequestParam(required = false) String param) {
	    try {
	        log.info("API call: getVehicleDetailsBeforeLogin with param = {}", param);
	        return service.getVehicleDetailsBeforeLog(param);
	    } catch (Exception e) {
	        log.error("Error while getting vehicle details", e);
	        ResponseModel errorResponse = new ResponseModel();
	        errorResponse.setHttpStatus("ERROR");
	        errorResponse.setMessage("An error occurred while processing the request. Please try again later.");
	        errorResponse.setData(e.getMessage());
	        return errorResponse;
	    }
	}

	@DeleteMapping("/deleteDocument/{docUuid}")
	public ResponseModel deleteDocument(@PathVariable String docUuid) {
	    ResponseModel response = new ResponseModel();
	    try {
	        boolean deleted = service.deleteDocumentByUuid(docUuid);
	        if (deleted) {
	            response.setHttpStatus(HttpStatus.SC_OK);
	            response.setMessage("Document deleted successfully.");
	        } else {
	            response.setHttpStatus(HttpStatus.SC_NOT_FOUND);
	            response.setMessage("Document not found with UUID: " + docUuid);
	        }
	    } catch (Exception e) {
	        log.error("Error deleting document with UUID {}: {}", docUuid, e.getMessage(), e);
	        response.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);
	        response.setMessage("Error deleting document.");
	    }
	    return response;
	}

	
//	Change -- Aman -- Start
	@PostMapping("/workflowBySurveyor")
	public ResponseModel workflowBySurveyor(@RequestBody WorkflowModel workflowModel) {
		String methodName = "workflowBySurveyor";
		try {
			log.info("Request : Saving workflow By Surveyor loginId: "
					+ workflowModel.getUserId() + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			return saveSurveyWizadService.workflowBySurveyor(workflowModel);

		} catch (Exception e) {
			log.error("An error occurred while Saving workflow By Surveyor loginId: "
					+ workflowModel.getUserId(), e);
			return null;
		}
	}
//	Change -- Aman -- End
	
	
	
//	@GetMapping("/check")
//	public ResponseModel finalDocumentView(){
//		String methodName = "finalDocumentView";
//		try {
//			log.info("Request : Fetching wurvey wizard data,  " + "  Method Name" + methodName + " Class : " + this.getClass());
//
//			return service.check();
//
//
//		} catch (Exception e) {
//			log.error("An error occurred while fetching survey wizard", e);
//			return null;
//		}
//	}
	
//	@PostMapping("/test")
//	public ResponseModel test(@RequestParam String companyGenId,@RequestParam Long insurenceGenId ) {
//	    String methodName = "reportDocumentsUpload";
//	    try {
//	        log.info("Request : Saving Survey Wizard Report Document Upload, Method Name: " + methodName + " Class: " + this.getClass());
//	        
//	        String res=service.calculateMetalDep(insurenceGenId,companyGenId);
//	        ResponseModel response = new ResponseModel();
//	        response.setHttpStatus("OK");
//	        response.setData(res);
//	        response.setMessage("success");
//	       
//	        return response;
//	    } catch (Exception e) {
//	        log.error("An error occurred while saving reportDocumentsUpload", e);
//	        
//	        // Creating a custom error response model
//	        ResponseModel errorResponse = new ResponseModel();
//	        errorResponse.setHttpStatus("ERROR");
//	        errorResponse.setMessage("An error occurred while processing the document upload. Please try again later.");
//	        errorResponse.setMessage(e.getMessage());  // Optionally include the exception message for debugging
//	        
//	        return errorResponse;
//	    }
//	}
	
	@PostMapping("/save/PartAssessmentPro")
	public ResponseModel saveAssessmentPro(@RequestBody PartsAssessmentProJson models) {
		String methodName = "saveAssesmentPro";
		try {

			return saveSurveyWizadService.saveAssesmentPro(models);

		} catch (Exception e) {
			log.error("An error occurred while Saving Saving Survey Wizad", e);
			return null;
		}
	}
	
	
	@GetMapping("/view/ViewPartsAssessmentPro")
	public ResponseModel ViewAssessmentPro(@RequestParam String companyGenId,@RequestParam Long insurenceGenId ) {
		String methodName = "saveAssesmentPro";
		try {
			log.info("Request : Saving Survey Wizad saveAssessmentPro,  " + "  Method Name" + methodName + " Class : " + this.getClass());

			
			 
				  return saveSurveyWizadService.ViewAssessmentPro(companyGenId,insurenceGenId);
			        // sabRowNo missing or zero
			  

		} catch (Exception e) {
			log.error("An error occurred while Saving Saving Survey Wizad", e);
			return null;
		}
	}
	
	
	
	@PostMapping("/save/LabourAssessmentPro")
	public ResponseModel LabourAssessmentPro(@RequestBody LabourAssessmentProJson models) {
		String methodName = "saveAssesmentPro";
		try {
			log.info("Request : Saving Survey Wizad LabourAssessmentPro,  " + "  Method Name" + methodName + " Class : " + this.getClass());

			return saveSurveyWizadService.LabourAssessmentPro(models);

		} catch (Exception e) {
			log.error("An error occurred while Saving LabourAssessmentPro" + "  Method Name" + methodName + " Class : " + this.getClass(), e);
			return null;
		}
	}
	@GetMapping("/view/ViewLabourAssessmentPro")
	public ResponseModel ViewLabourAssessmentPro(@RequestParam String companyGenId,@RequestParam Long insurenceGenId ) {
		String methodName = "ViewLabourAssessmentPro";
		try {
			log.info("Request : Saving Survey Wizad ViewLabourAssessmentPro,  " + "  Method Name" + methodName + " Class : " + this.getClass());

			return saveSurveyWizadService.ViewLabourAssessmentPro(companyGenId,insurenceGenId);

		} catch (Exception e) {
			log.error("An error occurred while Saving Saving Survey Wizad", e);
			return null;
		}
	}
	
	@DeleteMapping("/delete/PartAndLabour/AssessmentPro")
	public ResponseModel deletePartAndLabourAssessmentPro(@RequestParam List<Long> idList, @RequestParam Long insurenceGenId) {
		String methodName = "deletePartAndLabourAssessmentPro";
		ResponseModel model=new ResponseModel();
		try {
			
			if(insurenceGenId==0L || idList==null || idList.isEmpty()) {
				log.info("Request : Inavlid parameter ,  " + "  Method Name" + methodName + " Class : " + this.getClass());
				model.setHttpStatus("Invalid Parameter");
				model.setHttpStatus(HttpStatus.SC_BAD_REQUEST);
			}
			
	    return saveSurveyWizadService.deletePartAndLabourAssessmentPro(idList, insurenceGenId);

		} catch (Exception e) {
			log.error("An error occurred while deletePartAndLabourAssessmentPro", e);
			return null;
		}
	    
	}
	
	
	@DeleteMapping("/delete/PartAndLabour/LabourAssessmentPro")
	public ResponseModel deleteLabourAssessmentPro(@RequestParam List<Long> idList, @RequestParam Long insurenceGenId) {
		String methodName = "deleteLabourAssessmentPro";
		ResponseModel model=new ResponseModel();
		try {
			
			log.info("Delete request received for LabourAssessmentPro with id: {} and insurenceGenId: {} ,Method Name {} Class {}",
					idList.toString(), insurenceGenId,methodName,this.getClass());
			
			if(insurenceGenId==0L || idList==null || idList.isEmpty()) {
				log.info("Request : Inavlid parameter ,  " + "  Method Name" + methodName + " Class : " + this.getClass());
				model.setHttpStatus("Invalid Parameter");
				model.setHttpStatus(HttpStatus.SC_BAD_REQUEST);
			}
			
	    return saveSurveyWizadService.deleteLabourAssessmentPro(idList, insurenceGenId);

		} catch (Exception e) {
			log.error("Error while deleting Labour parts with ids={} and insurenceGenId={}. Exception: {}  Method Name {} Class {}",
					idList.toString(), insurenceGenId, e.getMessage(), e,methodName,this.getClass());
			model.setMessage("Error while deleting Labour parts : " + e.getLocalizedMessage());
			// response.setMessage("Error while deleting Part/Labour: " + e.getMessage());
			model.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);

		}
		
		return model;
	    
	}
	
	@PostMapping("/save/conclusionAssessmentPro")
	public ResponseModel conclusionAssessmentPro(@RequestBody ConclusionAssessmentProModel models) {
		String methodName = "conclusionAssessmentPro";
		try {
			log.info("Request : Saving Survey Wizad conclusionAssessmentPro,  " + "  Method Name" + methodName + " Class : " + this.getClass());

			return saveSurveyWizadService.conclusionAssessmentPro(models);

		} catch (Exception e) {
			log.error("An error occurred while Saving LabourAssessmentPro" + "  Method Name" + methodName + " Class : " + this.getClass(), e);
			return null;
		}
	}
	
	@GetMapping("/view/conclusionAssessment")
	public ResponseModel viewconclusionAssessment(@RequestParam String companyGenId,@RequestParam Long insurenceGenId ) {
		String methodName = "viewconclusionAssessment";
		try {
			log.info("Request : Saving Survey Wizad ViewLabourAssessmentPro,  " + "  Method Name" + methodName + " Class : " + this.getClass());

			return saveSurveyWizadService.viewconclusionAssessment(companyGenId,insurenceGenId);

		} catch (Exception e) {
			log.error("An error occurred while view conclusionAssessment Survey Wizad", e);
			return null;
		}
	}
//	
//    @GetMapping("/summary/calculation")
//    public ResponseModel getSummary(
//    		
//            @RequestParam String companyGenId,
//            @RequestParam Long insurenceGenId) {
//    	try {
//    	 return saveSurveyWizadService.getAggregatedValues(companyGenId, insurenceGenId);
//    	} catch (Exception e) {
//			log.error("An error occurred while deletePartAndLabourAssessmentPro", e);
//			return null;
//		}
//    }
	
	//Photo wizard 
	
	@PostMapping("/save/StatusPhotoWizard")
	public ResponseModel StatusPhotoWizard(@RequestBody PhotoWizardModel model) {
		String methodName = "StatusPhotoWizard";
		try {
			
			return saveSurveyWizadService.StatusPhotoWizard(model);

		} catch (Exception e) {
			log.error("An error occurred while Saving StatusPhotoWizard", e);
			return null;
		}
	}
	
	@PostMapping("/save/saveAssesmentPannelPro")
	public ResponseModel saveAssesmentPannelPro(@RequestBody CalculationPartAssessmentProModel pannelCal) {
		String methodName = "saveAssesmentPannelPro";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Respond : saving AssesmentPannelPro by , " + "companyGenId : " + pannelCal.getCompanyGenId()
					+ ", insurenceGenId : " + pannelCal.getInsurenceGenId() + "Method Name" + methodName + " Class : "
					+ this.getClass());

			if (pannelCal.getInsurenceGenId() == null || pannelCal.getInsurenceGenId() == 0L
					|| pannelCal.getCompanyGenId() == null || pannelCal.getCompanyGenId().trim().equals("")) {

				log.info("Respond : Invalid parameter , " + "companyGenId : " + pannelCal.getCompanyGenId()
						+ ", insurenceGenId : " + pannelCal.getInsurenceGenId() + "Method Name" + methodName
						+ " Class : " + this.getClass());

				response.setMessage("Respond : Invalid parameter , " + "companyGenId : " + pannelCal.getCompanyGenId()
						+ ", insurenceGenId : " + pannelCal.getInsurenceGenId());
				response.setHttpStatus(HttpStatus.SC_BAD_REQUEST);
			}

			response = saveSurveyWizadService.saveAssesmentPannelPro(pannelCal);

		} catch (Exception e) {
			log.error("Respond :exception occured while  saving AssesmentPannelPro by , " + "companyGenId : "
					+ pannelCal.getCompanyGenId() + ", insurenceGenId : " + pannelCal.getInsurenceGenId()
					+ "Method Name" + methodName + " Class : " + this.getClass());

			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);

			e.printStackTrace();
		}

		return response;
	}
	
	@PostMapping("/save/saveLabourAssessmentPannelPro")
	public ResponseModel saveLabourAssessmentPannelPro(@RequestBody CalculationLabourAssessmentProModel pannelCal) {
		String methodName = "saveLabourAssessmentPannelPro";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Respond : saving LabourAssessmentPannelPro by , " + "companyGenId : "
					+ pannelCal.getCompanyGenId() + ", insurenceGenId : " + pannelCal.getInsurenceGenId()
					+ "Method Name" + methodName + " Class : " + this.getClass());

			if (pannelCal.getInsurenceGenId() == null || pannelCal.getInsurenceGenId() == 0L
					|| pannelCal.getCompanyGenId() == null || pannelCal.getCompanyGenId().trim().equals("")) {

				log.info("Respond : Invalid parameter , " + "companyGenId : " + pannelCal.getCompanyGenId()
						+ ", insurenceGenId : " + pannelCal.getInsurenceGenId() + "Method Name" + methodName
						+ " Class : " + this.getClass());

				response.setMessage("Respond : Invalid parameter , " + "companyGenId : " + pannelCal.getCompanyGenId()
						+ ", insurenceGenId : " + pannelCal.getInsurenceGenId());
				response.setHttpStatus(HttpStatus.SC_BAD_REQUEST);
			}

			response = saveSurveyWizadService.saveLabourAssessmentPannelPro(pannelCal);

		} catch (Exception e) {
			log.error("Respond :exception occured while  saving LabourAssessmentPannelPro by , " + "companyGenId : "
					+ pannelCal.getCompanyGenId() + ", insurenceGenId : " + pannelCal.getInsurenceGenId()
					+ "Method Name" + methodName + " Class : " + this.getClass());

			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);

			e.printStackTrace();
		}

		return response;
	}
	
	
	//////// chnges by aayush 5/10/26 start
	// ================= RI REPORT =================

	@PostMapping("/saveRIReport")
	public ResponseModel saveRIReport(@RequestBody RIReportModel model) {

	    String methodName = "saveRIReport";

	    try {

	        log.info("Request : Saving RI Report, Method Name : {} Class : {}",
	                methodName, this.getClass());

	        return saveSurveyWizadService.saveRIReport(model);

	    } catch (Exception e) {

	        log.error("An error occurred while saving RI Report", e);

	        ResponseModel response = new ResponseModel();
	        response.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);
	        response.setMessage("Error while saving RI Report");
	        response.setData(e.getMessage());

	        return response;
	    }
	}


	@GetMapping("/getRIReport")
	public ResponseModel getRIReport(@RequestParam String referenceNo) {

	    String methodName = "getRIReport";

	    try {

	        log.info("Request : Fetching RI Report, Reference No : {}, Method Name : {}",
	                referenceNo, methodName);

	        return saveSurveyWizadService.getRIReport(referenceNo);

	    } catch (Exception e) {

	        log.error("An error occurred while fetching RI Report", e);

	        ResponseModel response = new ResponseModel();
	        response.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);
	        response.setMessage("Error while fetching RI Report");
	        response.setData(e.getMessage());

	        return response;
	    }
	}


//	@GetMapping("/getRIPartList")
//	public ResponseModel getRIPartList(@RequestParam String claimNo) {
//
//	    String methodName = "getRIPartList";
//
//	    try {
//
//	        log.info("Request : Fetching RI Part List, Claim No : {}, Method Name : {}",
//	                claimNo, methodName);
//
//	        return saveSurveyWizadService.getRIPartList(claimNo);
//
//	    } catch (Exception e) {
//
//	        log.error("An error occurred while fetching RI Part List", e);
//
//	        ResponseModel response = new ResponseModel();
//	        response.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);
//	        response.setMessage("Error while fetching RI Part List");
//	        response.setData(e.getMessage());
//
//	        return response;
//	    }
//	}

	
	////chngesm by aayush 5/10/2026 end
	///
	@PostMapping("/saveILA")
	public ResponseModel saveILA(@RequestBody ILAModel model) {
	    try {
	        return saveSurveyWizadService.saveILA(model);
	    } catch (Exception e) {
	        log.error("Error while saving ILA", e);

	        ResponseModel response = new ResponseModel();
	        response.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);
	        response.setMessage("Error while saving ILA");
	        response.setData(e.getMessage());
	        return response;
	    }
	}
	

@GetMapping("/getILA")
public ResponseModel getILA(
        @RequestParam String companyGenId,
        @RequestParam Long insurenceGenId,
        @RequestParam String referenceNo,
        @RequestParam String assetNumber) {

    try {
        return saveSurveyWizadService.getILA(
            companyGenId,
            insurenceGenId,
            referenceNo,
            assetNumber
        );
    } catch (Exception e) {
        log.error("Error while fetching ILA", e);

        ResponseModel response = new ResponseModel();
        response.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);
        response.setMessage("Error while fetching ILA");
        response.setData(e.getMessage());

        return response;
    }
}


//================= WORKSHOP PARTS RESPONSE =================

//Save Workshop Parts
@PostMapping("/saveWorkshopParts")
public ResponseModel saveWorkshopParts(
     @RequestBody List<WorkshopPartsResponseModel> models) {

 String methodName = "saveWorkshopParts";
 ResponseModel response = new ResponseModel();

 try {
     log.info("Request: Saving Workshop Parts, Method Name: {}", methodName);

     if (models == null || models.isEmpty()) {
         response.setHttpStatus(HttpStatus.SC_BAD_REQUEST);
         response.setMessage("Workshop Parts data is required");
         return response;
     }

     return saveSurveyWizadService.saveWorkshopParts(models);

 } catch (Exception e) {
     log.error("Error while saving Workshop Parts", e);

     response.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);
     response.setMessage("Error while saving Workshop Parts");
     response.setData(e.getMessage());

     return response;
 }
}


//Get Workshop Parts
@GetMapping("/getWorkshopParts")
public ResponseModel getWorkshopParts(
     @RequestParam String companyGenId,
     @RequestParam Long insurenceGenId,
     @RequestParam String referenceNo,
     @RequestParam String assetNumber) {

 String methodName = "getWorkshopParts";
 ResponseModel response = new ResponseModel();

 try {
     log.info("Request: Fetching Workshop Parts, Reference No: {}, Method Name: {}",
             referenceNo, methodName);

     return saveSurveyWizadService.getWorkshopParts(
             companyGenId,
             insurenceGenId,
             referenceNo,
             assetNumber
     );

 } catch (Exception e) {
     log.error("Error while fetching Workshop Parts", e);

     response.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);
     response.setMessage("Error while fetching Workshop Parts");
     response.setData(e.getMessage());

     return response;
 }
}

//================= DELETE ILA =================

@DeleteMapping("/deleteILA")
public ResponseModel deleteILA(
     @RequestParam String companyGenId,
     @RequestParam Long insurenceGenId,
     @RequestParam String referenceNo,
     @RequestParam String assetNumber) {

 String methodName = "deleteILA";
 ResponseModel response = new ResponseModel();

 try {

     log.info(
         "Request: Deleting ILA | companyGenId: {}, insurenceGenId: {}, referenceNo: {}, assetNumber: {}",
         companyGenId, insurenceGenId, referenceNo, assetNumber
     );

     // Validate parameters
     if (companyGenId == null || companyGenId.trim().isEmpty()
             || insurenceGenId == null || insurenceGenId <= 0
             || referenceNo == null || referenceNo.trim().isEmpty()
             || assetNumber == null || assetNumber.trim().isEmpty()) {

         response.setHttpStatus(HttpStatus.SC_BAD_REQUEST);
         response.setMessage("Invalid or missing parameters");
         return response;
     }

     return saveSurveyWizadService.deleteILA(
             companyGenId,
             insurenceGenId,
             referenceNo,
             assetNumber
     );

 } catch (Exception e) {

     log.error("Error in {}: {}", methodName, e.getMessage(), e);

     response.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);
     response.setMessage("Error while deleting ILA");
     response.setData(e.getMessage());

     return response;
 }
}

//================= DELETE WORKSHOP PARTS =================

@DeleteMapping("/deleteWorkshopParts")
public ResponseModel deleteWorkshopParts(
     @RequestParam String companyGenId,
     @RequestParam Long insurenceGenId,
     @RequestParam String referenceNo,
     @RequestParam String assetNumber) {

 String methodName = "deleteWorkshopParts";
 ResponseModel response = new ResponseModel();

 try {

     log.info(
         "Request: Deleting Workshop Parts | companyGenId: {}, insurenceGenId: {}, referenceNo: {}, assetNumber: {}",
         companyGenId, insurenceGenId, referenceNo, assetNumber
     );

     // Validate parameters
     if (companyGenId == null || companyGenId.trim().isEmpty()
             || insurenceGenId == null || insurenceGenId <= 0
             || referenceNo == null || referenceNo.trim().isEmpty()
             || assetNumber == null || assetNumber.trim().isEmpty()) {

         response.setHttpStatus(HttpStatus.SC_BAD_REQUEST);
         response.setMessage("Invalid or missing parameters");
         return response;
     }

     return saveSurveyWizadService.deleteWorkshopParts(
             companyGenId,
             insurenceGenId,
             referenceNo,
             assetNumber
     );

 } catch (Exception e) {

     log.error("Error in {}: {}", methodName, e.getMessage(), e);

     response.setHttpStatus(HttpStatus.SC_INTERNAL_SERVER_ERROR);
     response.setMessage("Error while deleting Workshop Parts");
     response.setData(e.getMessage());

     return response;
 }
}
}

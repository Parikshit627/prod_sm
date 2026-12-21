package com.insuretech.survey.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.insuretech.survey.constant.CommonConstants;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.serviceImpl.OrientalServiceImpl;

@RestController
@RequestMapping("/insurenceCompany")
public class OrientalController {

	Logger log = LoggerFactory.getLogger(OrientalController.class);

	@Autowired
	OrientalServiceImpl orientalServiceImpl;

	@PostMapping("/encryptRequest")
	public ResponseModel encryptRequest(@RequestParam Object json, @RequestParam String encryptedJson,
			@RequestParam String company) {
		String methodName = "encryptRequest";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : encryptRequest by company :  " + company + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			if (json == null || (company == null || company.isEmpty() || company.isBlank())) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter");

				log.info("Response : Invalid parameter" + "  Method Name" + methodName + " Class : " + this.getClass());

			} else {
//				 ObjectMapper objectMapper = new ObjectMapper();
//				 String jsonString = objectMapper.writeValueAsString(json);
				response = orientalServiceImpl.encryptRequest(json.toString(), encryptedJson, company);
			}

		} catch (Exception e) {
			log.error("Respond : exception occur while encrypting successfully encrypt , error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@GetMapping("/viewClaim")
	public ResponseModel viewClaim(@RequestParam String claimNo, @RequestParam String accessBy,
			@RequestParam String companyGenId, @RequestParam String company) {
		String methodName = "viewClaim";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : fetch claim from oriendal by claimNo :  " + claimNo + "  Method Name" + methodName
					+ " Class : " + this.getClass());

			if (claimNo == null || claimNo.isEmpty() || claimNo.isBlank()) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter");

				log.info("Response : Invalid parameter" + "  Method Name" + methodName + " Class : " + this.getClass());

			} else {

				if (company.equalsIgnoreCase(CommonConstants.ORIENTAL_ABBREVIATION)) {
					response = orientalServiceImpl.viewClaim(claimNo, accessBy, companyGenId);
				} else {
					response.setHttpStatus(HttpStatus.BAD_REQUEST);
					response.setMessage("Invalid company");
				}
			}

		} catch (Exception e) {
			log.error("Respond : exception occur while fetching claim from oriendal  , error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

@GetMapping("/fetchCattleClaimDetails")
public ResponseModel fetchCattleClaimDetails(
        @RequestParam String claimNo,
        @RequestParam String accessBy,
        @RequestParam String companyGenId,
        @RequestParam String company) {

    String methodName = "fetchCattleClaimDetails";
    ResponseModel response = new ResponseModel();

    try {
        if (claimNo == null || claimNo.isBlank()
                || accessBy == null || accessBy.isBlank()
                || companyGenId == null || companyGenId.isBlank()
                || company == null || company.isBlank()) {

            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Invalid parameter");
            return response;
        }

        if (company.equalsIgnoreCase(CommonConstants.ORIENTAL_ABBREVIATION)) {
            response = orientalServiceImpl.fetchCattleClaimDetails(
                    claimNo, accessBy, companyGenId);
        } else {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Invalid company");
        }

    } catch (Exception e) {
        log.error("Error fetching Cattle claim details: {}", e.getMessage(), e);
        response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
        response.setMessage("Error: " + e.getLocalizedMessage());
    }

    return response;
}


	@GetMapping("/createClaimRequest")
	public ResponseModel createClaimRequest(@RequestParam String claimNo, @RequestParam String accessBy,
			@RequestParam String companyGenId, @RequestParam String company) {
		String methodName = "createClaimRequest";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : create oriendal - claim by claimNo :  " + claimNo + ", accessBy : " + accessBy
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			if (claimNo == null || claimNo.isEmpty() || claimNo.isBlank() || company == null || company.isBlank()) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter");

				log.info("Response : Invalid parameter" + "  Method Name" + methodName + " Class : " + this.getClass());

			} else {
				if (company.equalsIgnoreCase(CommonConstants.ORIENTAL_ABBREVIATION)) {
					response = orientalServiceImpl.createClaimRequest(claimNo, accessBy, companyGenId);
				} else {
					response.setHttpStatus(HttpStatus.BAD_REQUEST);
					response.setMessage("Invalid company");
				}
			}

		} catch (Exception e) {
			log.error("Respond : exception occur while fetching claim from oriendal  , error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@GetMapping("/viewInsurenceCompanyResponse")
	public ResponseModel viewInsurenceCompanyResponse(@RequestParam String claimNo, @RequestParam String accessBy,
			@RequestParam String companyGenId, @RequestParam String company) {
		String methodName = "viewInsurenceCompanyResponse";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : fetch oriendal response by claimNo :  " + claimNo + ", accessBy : " + accessBy
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			if (claimNo == null || claimNo.isEmpty() || claimNo.isBlank() || company == null || company.isBlank()) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter");

				log.info("Response : Invalid parameter" + "  Method Name" + methodName + " Class : " + this.getClass());

			} else {
				if (company.equalsIgnoreCase(CommonConstants.ORIENTAL_ABBREVIATION)) {
					response = orientalServiceImpl.viewOrientalResponse(claimNo, accessBy, companyGenId);
				} else {
					response.setHttpStatus(HttpStatus.BAD_REQUEST);
					response.setMessage("Invalid company");
				}
			}

		} catch (Exception e) {
			log.error("Respond : exception occur while fetching oriendal response  , error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());

			e.printStackTrace();
		}

		return response;
	}

	@PostMapping("/saveOrientalFinalSubmission")
	public ResponseModel saveOrientalFinalSubmission(@RequestParam Long insurenceGenId, @RequestParam String accessBy,
			@RequestParam String companyGenId, @RequestParam String company) {
		String methodName = "saveOrientalFinalSubmission";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : OrientalFinalSubmission by insurenceGenId :  " + insurenceGenId + ", accessBy : "
					+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

			if (insurenceGenId == null || insurenceGenId == 0L || companyGenId == null || companyGenId.isBlank()
					|| company == null || company.isBlank()) {
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter");

				log.info("Response : Invalid parameter" + "  Method Name" + methodName + " Class : " + this.getClass());

			} else {
				if (company.equalsIgnoreCase(CommonConstants.ORIENTAL_ABBREVIATION)) {
					response = orientalServiceImpl.saveOrientalFinalSubmission(insurenceGenId, accessBy, companyGenId);
				} else {
					response.setHttpStatus(HttpStatus.BAD_REQUEST);
					response.setMessage("Invalid company");
				}
			}

		} catch (Exception e) {
			log.error("Respond : exception occur while saving final submission oriendal response  , error :   "
					+ e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());

			e.printStackTrace();
		}

		return response;
	}

	@PostMapping("/saveOrientalClaimRequest")
	public ResponseModel saveOrientalClaimRequest(@RequestParam long insurenceGenId, @RequestParam String insurer,
			@RequestParam String claimNo, @RequestParam String accessBy, @RequestParam String companyGenId,
			@RequestParam String company) {
		String methodName = "saveOrientalClaimRequest";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : save Oriental ClaimRequest - claim by claimNo :  " + claimNo + ", accessBy : "
					+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

			if (claimNo == null || claimNo.isEmpty() || claimNo.isBlank() || company == null || company.isBlank()
					|| insurenceGenId == 0L || insurer == null || insurer.isBlank() || insurer.isEmpty()) {

				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid parameter");

				log.info("Response : Invalid parameter" + "  Method Name" + methodName + " Class : " + this.getClass());

			} else {
				if (company.equalsIgnoreCase(CommonConstants.ORIENTAL_ABBREVIATION)) {
					response = orientalServiceImpl.saveOrientalClaimRequest(insurenceGenId, company, insurer,
							claimNo, accessBy, companyGenId);
				} else {
					response.setHttpStatus(HttpStatus.BAD_REQUEST);
					response.setMessage("Invalid company");
				}
			}

		} catch (Exception e) {
			log.error("Respond : exception occur while saving Oriental ClaimRequest   , error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());

			e.printStackTrace();
		}

		return response;
	}

//	@PostMapping("/requestDocUploadUrl")
//	public ResponseModel requestDocUploadUrl(
//	        @RequestParam String claimNo,
//	        @RequestParam String fileType,
//	        @RequestParam String documentType,   // ✅ ADD THIS
//	        @RequestParam Long insuranceGenId,
//	        @RequestParam String accessBy,
//	        @RequestParam String companyGenId) {
//
//	    String methodName = "requestDocUploadUrl";
//	    ResponseModel response = new ResponseModel();
//
//	    try {
//	        log.info("Request : requestDocUploadUrl for claimNo : " + claimNo);
//
//	        if (claimNo == null || claimNo.isBlank() ||
//	            fileType == null || fileType.isBlank() ||
//	            documentType == null || documentType.isBlank() ||   
//	            insuranceGenId == null ||
//	            accessBy == null || accessBy.isBlank() ||
//	            companyGenId == null || companyGenId.isBlank()) {
//
//	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
//	            response.setMessage("Invalid parameter");
//
//	        } else {
//
//	            response = orientalServiceImpl.requestDocumentUploadUrl(
//	                    claimNo, fileType, documentType, insuranceGenId, accessBy, companyGenId);
//	        }
//
//	    } catch (Exception e) {
//	        log.error("Error : " + e.getMessage());
//	        response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
//	        response.setMessage("Error : " + e.getLocalizedMessage());
//	    }
//
//	    return response;
//	}
//	
//	
//	@PostMapping(value = "/executeS3Put", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
//	public ResponseModel executeS3Put(
//	        @RequestParam("s3Url") String s3Url,
//	        @RequestParam("fileExtension") String fileExtension,
//	        @RequestParam("file") MultipartFile file) throws IOException {
//
//	    byte[] fileData = file.getBytes();
//
//	    return orientalServiceImpl.uploadDocumentToOrientalS3(s3Url, fileData, fileExtension);
//	}

	
}

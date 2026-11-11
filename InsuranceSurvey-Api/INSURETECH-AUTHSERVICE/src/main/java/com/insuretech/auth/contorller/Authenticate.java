package com.insuretech.auth.contorller;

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

import com.insuretech.auth.model.AuthDetailModel;
import com.insuretech.auth.model.GuestUserModel;
import com.insuretech.auth.model.ResponseModel;
import com.insuretech.auth.service.AuthenticateService;

@RestController
@RequestMapping("/authenticate")
public class Authenticate {

	Logger log = LoggerFactory.getLogger(RegistrationController.class);

	@Autowired
	AuthenticateService authenticateService;

	@PostMapping("/authenticateCredential")
	public ResponseModel authenticateCredential(@RequestBody AuthDetailModel authDetails) {
		String methodName = "authenticateCredential";
		try {
			log.info("Now we are authenticate the Credential entered by the user.... credential Details are :- "
					+ authDetails + "  Method Name" + methodName + " Class : " + this.getClass());
			return authenticateService.authenticateCredential(authDetails);

		} catch (Exception e) {
			log.error("An error occurred while authenticate the Credential entered by the user: ", e);
			return null;
		}
	}
	
//	Change -- Aman -- Start
	@PostMapping("/authenticateCredentialSurveyor")
	public ResponseModel authenticateCredentialSurveyor(@RequestBody AuthDetailModel authDetails) {
		String methodName = "authenticateCredentialSurveyor";
		try {
			log.info("Now we are authenticate the Credential entered by the user.... credential Details are :- "
					+ authDetails + "  Method Name" + methodName + " Class : " + this.getClass());
			return authenticateService.authenticateCredentialSurveyor(authDetails);

		} catch (Exception e) {
			log.error("An error occurred while authenticate the Credential entered by the user: ", e);
			return null;
		}
	}
//	Change -- Aman -- End
	
	@GetMapping("/getCreditUsed")
	public ResponseModel getCreditUsed(@RequestParam String userName) {
		String methodName = "getCreditUsed";
		try {
			log.info("Request : Finding creadit Used by userName: " + userName
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			return authenticateService.getCreditUsed(userName);

		} catch (Exception e) {
			log.error("An error occurred while  Finding creadit Used by userName: " + userName, e);
			return null;
		}
	}
	
	@PostMapping("/authenticateForGuestUser")
	public ResponseModel authenticateForGuestUser(@RequestBody GuestUserModel authDetails) {
		String methodName = "authenticateForGuestUser";
		try {
			log.info("Now we are authenticate the Credential entered by the user.... credential Details are :- "
					+ authDetails + "  Method Name" + methodName + " Class : " + this.getClass());
			return authenticateService.authenticateForGuestUser(authDetails);

		} catch (Exception e) {
			log.error("An error occurred while authenticate the Credential entered by the user: ", e);
			return null;
		}
	}
	
	@GetMapping("/allCounts")
	public ResponseModel getAllCounts() {
	    String methodName = "getDashboard";

	    try {
	        log.info("Fetching data... Method Name: " + methodName);
	        return authenticateService.getAllCounts();

	    } catch (Exception e) {
	        log.error("Error while fetching data", e);

	        ResponseModel response = new ResponseModel();
	        response.setHttpStatus("FAILURE");
	        response.setMessage("Something went wrong");

	        return response;
	    }
	}
	
	@GetMapping("/getCreditHistory")
	public ResponseModel getCreditHistory(@RequestParam String userName) {
		String methodName = "getCreditHistory";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Finding creadit history by userName:" + userName + "  Method Name" + methodName + " Class : " + this.getClass());

			if(userName==null || userName.isBlank() || userName.isEmpty()) {
				
				log.info("Invalid parameter -- userName:" + userName + "  Method Name" + methodName + " Class : " + this.getClass());
				
				response.setMessage("Invalid parameter ");
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
			}

			response=authenticateService.getCreditHistory(userName);

		} catch (Exception e) {
			log.error("An error occurred while Finding creadit history by userName: " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		}
		return response;
	}
	
	
	@PostMapping("/updateUserCredit")
	public ResponseModel updateUserCredit(@RequestParam String userName,@RequestParam long assignedCredit) {
		String methodName = "updateUserCredit";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Finding creadit history by userName:" + userName + "  Method Name" + methodName + " Class : " + this.getClass());

			if(userName==null || userName.isBlank() || userName.isEmpty()) {
				
				log.info("Invalid parameter -- userName:" + userName + "  Method Name" + methodName + " Class : " + this.getClass());
				
				response.setMessage("Invalid parameter ");
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
			}

			response=authenticateService.updateUserCredit(userName,assignedCredit);

		} catch (Exception e) {
			log.error("An error occurred while Finding creadit history by userName: " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		}
		return response;
	}
	
	@GetMapping("/brandingDetails")
	public ResponseModel brandingDetails() {
		String methodName = "brandingDetails";
		ResponseModel response = new ResponseModel();

		try {
			log.info("fetching banding details Method Name" + methodName + " Class : "
					+ this.getClass());
			
			response=authenticateService.brandingDetails();

		} catch (Exception e) {
			log.error("An error occurred while fetching branding details " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		}
		return response;
	}

}

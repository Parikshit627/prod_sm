package com.insuretech.auth.contorller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import com.insuretech.auth.constant.CommonConstants;
import com.insuretech.auth.model.AllModuleRequestsModel;
import com.insuretech.auth.model.CommonMailModel;
import com.insuretech.auth.model.GuestUserModel;
import com.insuretech.auth.model.ResponseModel;
import com.insuretech.auth.model.SaveUserRegistrationModel;
import com.insuretech.auth.service.RegistrationService;

@RestController
@RequestMapping("/registration")
public class RegistrationController {

	Logger log = LoggerFactory.getLogger(RegistrationController.class);
	
	@Value("${EMAIL_SERVICE}")
	private String emailServiceUrl;

	@Autowired
	RegistrationService registrationService;
	
	@Autowired
	RestTemplate restTemplate;
	
	@PostMapping("/saveCompanyRegistration")
	public ResponseModel saveCompanyRegistration(@RequestBody SaveUserRegistrationModel saveUserRegistrationModel) {
		String methodName = "saveCompanyRegistration";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Saving Company registration for email id: " + saveUserRegistrationModel.getEmailId()
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			response=registrationService.saveCompanyRegistration(saveUserRegistrationModel);
			if(response.getHttpStatus()==HttpStatus.OK) {
				try {
					log.info("Request : Sending email for successfull Company registration for email id: " + saveUserRegistrationModel.getEmailId()
					+ "  Method Name" + methodName + " Class : " + this.getClass());
					CommonMailModel commonMailModel=new CommonMailModel();
					Map<String,String> param=new HashMap<>();
					param.put("full_name", saveUserRegistrationModel.getFullName());
					param.put("email_id", saveUserRegistrationModel.getEmailId());
					
					commonMailModel.setCompanyGenId(saveUserRegistrationModel.getEmailId());
					commonMailModel.setEmailList(List.of(saveUserRegistrationModel.getEmailId()));
					commonMailModel.setTemplateId(CommonConstants.REGISTATION_EMAIL_TEMPLATE_ID);
					commonMailModel.setParam(param);
					
					ResponseEntity<ResponseModel> apiResponse = restTemplate.postForEntity(emailServiceUrl, commonMailModel, ResponseModel.class);

					if (apiResponse.getBody() != null && "success".equalsIgnoreCase((String) apiResponse.getBody().getMessage())) {
						log.info("Response : Email Send successfully for Company registration by email id: " + saveUserRegistrationModel.getEmailId()
						+ "  Method Name" + methodName + " Class : " + this.getClass());
					}else {
						log.error("Response : Email Send unsuccessfull for Company registration by email id: " + saveUserRegistrationModel.getEmailId()
						+ "  Method Name" + methodName + " Class : " + this.getClass());
					}
				}catch(Exception e) {
					e.printStackTrace();				}
				
			}
			return response;

		} catch (Exception e) {
			log.error("An error occurred while Saving Company registration for email id: " + saveUserRegistrationModel.getEmailId(), e);
			return null;
		}
	}

	@PostMapping("/saveAnotherRegistration")
	public ResponseModel saveAnotherRegistration(@RequestBody SaveUserRegistrationModel saveUserRegistrationModel) {
		String methodName = "saveAnotherRegistration";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Saving Another registration for email id: " + saveUserRegistrationModel.getEmailId()
			+ " For Role: " + saveUserRegistrationModel.getProfessionalType() + "  Method Name" + methodName + " Class : " + this.getClass());

			response=registrationService.saveAnotherRegistration(saveUserRegistrationModel);
			
			if(response.getHttpStatus()==HttpStatus.OK) {
				try {
					log.info("Request : Sending email for successfull Company registration for email id: " + saveUserRegistrationModel.getEmailId()
					+ "  Method Name" + methodName + " Class : " + this.getClass());
					CommonMailModel commonMailModel=new CommonMailModel();
					Map<String,String> param=new HashMap<>();
					param.put("full_name", saveUserRegistrationModel.getFullName());
					param.put("email_id", saveUserRegistrationModel.getEmailId());
					
					commonMailModel.setCompanyGenId(saveUserRegistrationModel.getEmailId());
					commonMailModel.setEmailList(List.of(saveUserRegistrationModel.getEmailId()));
					commonMailModel.setTemplateId(CommonConstants.REGISTATION_EMAIL_TEMPLATE_ID);
					commonMailModel.setParam(param);
					
					ResponseEntity<ResponseModel> apiResponse = restTemplate.postForEntity(emailServiceUrl, commonMailModel, ResponseModel.class);

					if (apiResponse.getBody() != null && "success".equalsIgnoreCase((String) apiResponse.getBody().getMessage())) {
						log.info("Response : Email Send successfully for Company registration by email id: " + saveUserRegistrationModel.getEmailId()
						+ "  Method Name" + methodName + " Class : " + this.getClass());
					}else {
						log.error("Response : Email Send unsuccessfull for Company registration by email id: " + saveUserRegistrationModel.getEmailId()
						+ "  Method Name" + methodName + " Class : " + this.getClass());
					}
				}catch(Exception e) {
					e.printStackTrace();				}
				
			}

		} catch (Exception e) {
			log.error("An error occurred while Saving Another registration for email id: " + saveUserRegistrationModel.getEmailId() + " For Role: " + saveUserRegistrationModel.getProfessionalType(), e);
			return null;
		}
		return response;
	   
	}
	
	@GetMapping("/findDuplicateByEmail")
	public ResponseModel findDuplicateByEmail(@RequestParam String emailId) {
		String methodName = "findDuplicateByEmail";
		try {
			log.info("Request : Finding duplicate by email id: " + emailId
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			return registrationService.findDuplicateByEmail(emailId);

		} catch (Exception e) {
			log.error("An error occurred while Finding duplicate by email id: " + emailId, e);
			return null;
		}
	}

	@GetMapping("/findDuplicateByPhone")
	public ResponseModel findDuplicateByPhone(@RequestParam long phoneNo) {
		String methodName = "findDuplicateByPhone";
		try {
			log.info("Request : Finding duplicate by phone No: " + phoneNo
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			return registrationService.findDuplicateByPhone(phoneNo);

		} catch (Exception e) {
			log.error("An error occurred while Finding duplicate by phone No: " + phoneNo, e);
			return null;
		}
	}
	
	@PostMapping("/upadateRegistrationDetails")
	public ResponseModel upadateRegistrationDetails(@RequestBody SaveUserRegistrationModel saveUserRegistrationModel) {
		String methodName = "upadateRegistrationDetails";
		try {
			log.info("Request : upadate Registration Details for email id: " + saveUserRegistrationModel.getEmailId()
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			return registrationService.upadateRegistrationDetails(saveUserRegistrationModel);

		} catch (Exception e) {
			log.error("An error occurred while upadate Registration Details for email id: " + saveUserRegistrationModel.getEmailId(), e);
			return null;
		}
	}
	
	@GetMapping("/findRegistrationDetails")
	public ResponseModel findRegistrationDetails(@RequestParam String userName, @RequestParam(required = false) String companyRegGenId) {
		String methodName = "findRegistrationDetails";
		try {
			log.info("Request : Finding Registration Details by userName: " + userName + " And companyRegGenId: "+ companyRegGenId
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			return registrationService.findRegistrationDetails(userName, companyRegGenId);

		} catch (Exception e) {
			log.error("An error occurred while Finding Registration Details by userName: " + userName + " And companyRegGenId: " + companyRegGenId + e);
			return null;
		}
	}
	
	@GetMapping("/getAllService")
	public ResponseModel getAllService() {
		String methodName = "getAllService";
		try {
			log.info("Request : Fetching All services "+ "  Method Name" + methodName + " Class : " + this.getClass());
			
			return registrationService.getAllService();

		} catch (Exception e) {
			log.info("Respond : data getted successfully "+ "  Method Name" + methodName + " Class : " + this.getClass());
			return null;
		}
	}
	
	@GetMapping("/getUserByBranch")
	public ResponseModel getUserByBranch(@RequestParam Long branchId,@RequestParam String companyGenId,@RequestParam String professionalType) {
		String methodName = "getUserByBranch";
		try {
			log.info("Request : Fetching " + "  Method Name" + methodName + " Class : " + this.getClass());
			
			return registrationService.getUserByBranch(branchId,companyGenId,professionalType);

		} catch (Exception e) {
			log.error("An error occurred while Fetching user by branch : " + e.getMessage() + "  Method Name" + methodName
					+ " Class : " + this.getClass());
			return null;
		}
	}
	
	@GetMapping("/getUserByCompanyGenId")
	public ResponseModel getUserByCompanyGenId(@RequestParam String companyGenId,@RequestParam String professionalType) {
		String methodName = "getUserByCompanyGenId";
		try {
			log.info("Request : Fetching " + "  Method Name" + methodName + " Class : " + this.getClass());
			
			return registrationService.getUserByCompanyGenId(companyGenId,professionalType);

		} catch (Exception e) {
			log.error("An error occurred while Fetching user by companyGenId: " + e.getMessage() + "  Method Name" + methodName
					+ " Class : " + this.getClass());
			return null;
		}
	}
	
	@PostMapping("/updateUserActiveStatus")
	public ResponseModel  updateUserActiveStatus(@RequestParam Long regId,@RequestParam Boolean locked) {
		String methodName = "updateUserActiveStatus";
		try {
			log.info("Request : Updating user  " + "  Method Name" + methodName + " Class : " + this.getClass());
			
			return registrationService.updateUserActiveStatus(regId,locked);

		} catch (Exception e) {
			log.error("An error occurred while updating  user by regId : "+regId + e.getMessage() + "  Method Name" + methodName
					+ " Class : " + this.getClass());
			return null;
		}
	}
	
	
	@PostMapping("/saveGuestUser")
	public ResponseModel saveGuestUser(@RequestBody GuestUserModel guestUserModel) {
		String methodName = "saveGuestUser";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Saving guest registration for email id: " + guestUserModel.getEmail()
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			response=registrationService.saveGuestUser(guestUserModel);

			return response;

		} catch (Exception e) {
			log.error("An error occurred while Saving Company registration for email id: " + guestUserModel.getEmail(), e);
			return null;
		}
	}
	
	@GetMapping("/checkDuplicateAbbrevation")
	public ResponseModel checkDuplicateAbbrevation(@RequestParam String abbrevation) {
		String methodName = "checkDuplicateAbbrevation";
		try {
			log.info("check Duplicate Abbrevation,  abbrevation :"
					+ abbrevation  + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			return registrationService.checkDuplicateAbbrevation(abbrevation);

		} catch (Exception e) {
			log.error("An error occurred while checking Duplicate Abbrevation"
					+ e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());
			return null;
		}
	}
	
	@GetMapping("/getCompanyRegistrationByCompanyRegGenId")
	public ResponseModel getCompanyRegistrationByCompanyRegGenId(@RequestParam String companyRegGenId) {
		String methodName = "getCompanyRegistrationByCompanyRegGenId";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Find company Details by companyRegGenId :" + companyRegGenId + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		   if(companyRegGenId!=null && !companyRegGenId.equals("")) {
			   response=registrationService.getCompanyRegistrationByCompanyRegGenId(companyRegGenId);
		   }else {
			   response.setHttpStatus(HttpStatus.BAD_REQUEST);
			response.setMessage("Invalid Parameter");
		   }

		} catch (Exception e) {
			log.error("An error occurred while Find company Details by companyRegGenId : "+ companyRegGenId +" ,error :"+ e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : "+e.getLocalizedMessage());
		
		}
		return response;
	}
	
	@PostMapping("/getAllModuleRequests")
	public ResponseModel getAllModuleRequests(@RequestBody AllModuleRequestsModel allModuleRequestsModel) {
		String methodName = "getAllModuleRequests";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Find AllModuleRequests by companyRegGenId :" + allModuleRequestsModel.getCompanyGenId() + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		   if(allModuleRequestsModel.getCompanyGenId()!=null && !allModuleRequestsModel.getCompanyGenId().equals("")) {
			   response=registrationService.getAllModuleRequests(allModuleRequestsModel);
		   }else {
			   response.setHttpStatus(HttpStatus.BAD_REQUEST);
			response.setMessage("Invalid Parameter");
		   }

		} catch (Exception e) {
			log.error("An error occurred while Finding AllModuleRequests by companyRegGenId : "+ allModuleRequestsModel.getCompanyGenId() +" ,error :"+ e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : "+e.getLocalizedMessage());
		
		}
		return response;
	}
	
	
	@GetMapping("/getInsurenceCompanyIssuedCode")
	public ResponseModel getInsurenceCompanyIssuedCode(  @RequestParam String companyGenId, @RequestParam String companyAbb) {

	    String methodName = "getInsurenceCompanyIssuedCode";
	    try {
	    	log.info( "Request : Fetching insurance company issued code "  + "Method Name: "  + methodName  + " companyGenId: "  + companyGenId
	                + " companyAbb: " + companyAbb );

	        return registrationService.getInsurenceCompanyIssuedCode( companyGenId, companyAbb   );

	    } catch (Exception e) {

	        log.error(  "An error occurred while fetching insurance company issued code: "  + e.getMessage()  + " Method Name: " + methodName
	                + " Class: " + this.getClass(),e );
	        return null;
	    }
	}
	
	
	//change --aayush -- start 30-10-2026
	@GetMapping("/getUsersByMultipleCompanyGenIds")
	public ResponseModel getUsersByMultipleCompanyGenIds(
	        @RequestParam List<String> companyGenIds,
	        @RequestParam String professionalType) {

	    String methodName = "getUsersByMultipleCompanyGenIds";

	    try {
	        log.info("Request: Fetching users for multiple companies. Method: " + methodName);

	        return registrationService.getUsersByMultipleCompanyGenIds(
	                companyGenIds, professionalType);

	    } catch (Exception e) {
	        log.error("Error fetching users: " + e.getMessage(), e);
	        return null;
	    }
	}
		 //change --aayush -- end 30-10-2026
	
}

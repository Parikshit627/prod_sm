package com.insuretech.auth.serviceImpl;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.insuretech.auth.constant.CommonConstants;
import com.insuretech.auth.entity.Branding;
import com.insuretech.auth.entity.CommonInfo;
import com.insuretech.auth.entity.CompanyRegistered;
import com.insuretech.auth.entity.Efficiency;
import com.insuretech.auth.entity.FeatureMaster;
import com.insuretech.auth.entity.GuestUserDetails;
import com.insuretech.auth.entity.Registered;
import com.insuretech.auth.entity.UserFeatureOverride;
import com.insuretech.auth.entity.UserSurveyorBasicDetails;
import com.insuretech.auth.model.ApplicationDashboardModel;
import com.insuretech.auth.model.AuthDetailModel;
import com.insuretech.auth.model.CattleDashboardModel;
import com.insuretech.auth.model.GuestUserModel;
import com.insuretech.auth.model.ResponseModel;
import com.insuretech.auth.service.AuthenticateService;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class AuthenticateServiceImpl extends AbstractMasterRepository implements AuthenticateService {

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Override
	public ResponseModel authenticateCredential(AuthDetailModel authDetails) {
		String methodName = "authenticateCredential";
		ResponseModel response = new ResponseModel();
		List<String> service = new ArrayList<>();

		try {
			log.info("Finding Credential details by userName Method " + methodName + " ... Model Details are :- "
					+ authDetails);

			Registered registered = registeredRepo.findByUserName(authDetails.getUserName());

			if (registered == null) {
				response.setHttpStatus(HttpStatus.UNAUTHORIZED);
				response.setMessage("Invalid username or password");
				return response;
			}
			String dbPassword = registered.getAuthPassword();
			String enteredPassword = authDetails.getUserPassword();
			boolean isPasswordValid = false;

			// Case 1: Encrypted password
			if (dbPassword != null && dbPassword.startsWith("$2")) {

				isPasswordValid = passwordEncoder.matches(enteredPassword, dbPassword);

			}
			// Case 2: Old plain text password
			else if (dbPassword != null && dbPassword.equals(enteredPassword)) {

				isPasswordValid = true;

				// 🔥 Convert old plain password to encrypted
				String encoded = passwordEncoder.encode(enteredPassword);
				registered.setAuthPassword(encoded);
				registeredRepo.save(registered);
				CompanyRegistered companyRegistered = companyRegisteredRepo
						.findByCompanyGenId(registered.getCompanyRegGenId());

				if (companyRegistered != null && companyRegistered.getPassword() != null
						&& !companyRegistered.getPassword().startsWith("$2")) {

					companyRegistered.setPassword(encoded);
					companyRegisteredRepo.save(companyRegistered);
				}
			}

			CompanyRegistered companyRegistered = companyRegisteredRepo
					.findByCompanyGenId(registered.getCompanyRegGenId());
			if (isPasswordValid) {
				authDetails.setUserPassword("");
				authDetails.setRoleId(registered.getRoleId());
				authDetails.setAccessLogin(true);
				authDetails.setToken("abcdefghij");
				authDetails.setFullName(registered.getFullName());
				authDetails.setCompanyGenId(registered.getCompanyRegGenId());
				authDetails.setInsurenceGenId(registered.getInsurenceGenId());
				authDetails.setRegCode(registered.getRegCode());
				authDetails.setLogouuid(registered.getLogoUUID());
				authDetails.setRegAbbreviation(registered.getRegAbbreviation());

//				if (companyRegistered.getMoter() != null && companyRegistered.getMoter()) {
//					service.add("motor");
//				}
//				if (companyRegistered.getEng() != null && companyRegistered.getEng()) {
//					service.add("eng");
//				}
//				if (companyRegistered.getFire() != null && companyRegistered.getFire()) {
//					service.add("fire");
//				}
//				if (companyRegistered.getMarine_cargo() != null && companyRegistered.getMarine_cargo()) {
//					service.add("marine cargo");
//				}
//				if (companyRegistered.getMisc() != null && companyRegistered.getMisc()) {
//					service.add("misc");
//				}
//				if (companyRegistered.getOther() != null && companyRegistered.getOther()) {
//					service.add("other");
//				}
//				authDetails.setService(service);
				
				
				Efficiency efficiency = efficiencyRepo.findTopByUserNameOrderByEfficiencyIdDesc(registered.getCompanyRegGenId());
				if(efficiency!=null) {
					
					if(efficiency.getPlan()!=null) {
						Set<String> features = planFeatureMappingRepo
						        .getPlanFeatures(efficiency.getPlan().getPricingGenId())
						        .stream()
						        .map(FeatureMaster::getFeatureCode)
						        .collect(Collectors.toSet());

								List<UserFeatureOverride> overrides =
										userFeatureOverrideRepo.findByCompanyGenId(registered.getCompanyRegGenId());
							
								for (UserFeatureOverride override : overrides) {
							
								    String code = override.getFeature().getFeatureCode();
							
								    if (!override.getAccessGrant()) {
								    	features.remove(code);      // Revoke
								    }
								    else {
								    	features.add(code);
								    	
								    	if(CommonConstants.COMMON_INTERFACE_CODE.equals(code)) {
								    		authDetails.setCommonInterfaceDate(override.getCreatedDtm());
								    	}
								  
								    }
								}
								
								authDetails.setService(features);
					}
				}
				
				authDetails.setAssignedCredit(efficiency.getAssignedCredit());
				authDetails.setUsedCredit(efficiency.getUsedCredit());
				authDetails.setProfessionalType(registered.getProfessionalType());

				// Undertaking details from registered table
				authDetails.setUndertakingAccepted(
				    Boolean.TRUE.equals(registered.getUndertakingAccepted())
				);

				authDetails.setUndertakingEmailSent(
				    Boolean.TRUE.equals(registered.getUndertakingEmailSent())
				);

				authDetails.setEmail(registered.getEmailId());
				
//					authDetails.setPhotoDocId(registered.getPhotoGraphDocUniqueId());

				log.info("Saving Credential details by IN Login History Table Method " + methodName
						+ " ... Model Details are :- " + authDetails);
				String isSucces = "Y";
				saveUserLoginHistory(authDetails, isSucces);

				response.setData(authDetails);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data save Successfully");

			} else {
				String isSucces = "N";
				saveUserLoginHistory(authDetails, isSucces);
				authDetails.setAccessLogin(false);
			}
		} catch (Exception e) {
			log.error("An error occurred while authenticate the Credential entered by the user: " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	public void saveUserLoginHistory(AuthDetailModel authDetails, String isSucces) {
		String methodName = "saveUserLoginHistory";
		try {
			log.info("Going to Saving Credential details by IN Login History Table Method " + methodName + " class : "
					+ getClass());

			log.info("User Login History save successfully...  ," + "Method Name : " + methodName + "  class : "
					+ getClass());
		} catch (Exception e) {
			log.error("An error occurred while Saving Credential details by IN Login History Table: " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
		}
	}

	@Override
	public ResponseModel getCreditUsed(String userName) {
		String methodName = "getCreditUsed";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Finding credit Used by userName:" + userName + "  Method Name" + methodName + " Class : "
					+ this.getClass());
			List<Efficiency> efficiencyList = efficiencyRepo.findByUserNameOrderByEfficiencyIdDesc(userName);
			if (efficiencyList != null && !efficiencyList.isEmpty()) {
				Efficiency efficiency = efficiencyList.get(0);
				response.setData(efficiency);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data fetched Successfully");

				log.info("Respond : data founded successfully for userName: " + userName + "  Method Name" + methodName
						+ " Class : " + this.getClass());
			} else {
				log.info("Respond : No Data Found for userName: " + userName + "  Method Name" + methodName
						+ " Class : " + this.getClass());
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No Data Found");
			}

		} catch (Exception e) {
			log.error("An error occurred while Finding credit Used by userName: " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel authenticateCredentialSurveyor(AuthDetailModel authDetails) {
		String methodName = "authenticateCredential";
		ResponseModel response = new ResponseModel();
		List<String> service = new ArrayList<>();
		HashMap<String, Object> map = new HashMap<String, Object>();
		Boolean isPasswordValid=false;
		try {
			log.info("Finding Credential details by userName Method " + methodName + " ... Model Details are :- "
					+ authDetails);

			Registered registered = registeredRepo.findByUserName(authDetails.getUserName());
			
			if (registered == null) {
				authDetails.setAccessLogin(false);
				map.put("authDetails", authDetails);
				response.setData(map);
				response.setMessage("Surveyor Not Registered...");
				log.info("Surveyor Not Registered..." + " Method name :" + methodName + " class :" + getClass());
			} 
			
			else if (registered !=null && registered.getAuthPassword() != null && registered.getAuthPassword().startsWith("$2")) {

				isPasswordValid = passwordEncoder.matches(authDetails.getUserPassword(), registered.getAuthPassword());

			}else {
				isPasswordValid=registered.getAuthPassword().equalsIgnoreCase(authDetails.getUserPassword());
			}
			
			if (isPasswordValid) {

				authDetails.setUserPassword("");
				authDetails.setRoleId(registered.getRoleId());
				authDetails.setAccessLogin(true);
				authDetails.setToken("abcdefghij");
				authDetails.setFullName(registered.getFullName());
				authDetails.setCompanyGenId(registered.getCompanyRegGenId());
				authDetails.setInsurenceGenId(registered.getInsurenceGenId());
				authDetails.setRegCode(registered.getRegCode());
				authDetails.setLogouuid(registered.getLogoUUID());
				authDetails.setRegAbbreviation(registered.getRegAbbreviation());
				authDetails.setEmail(registered.getEmailId());

//				CompanyRegistered companyRegistered = companyRegisteredRepo
//						.findByCompanyGenId(registered.getCompanyRegGenId());
//
//				if (companyRegistered.getMoter() != null && companyRegistered.getMoter()) {
//					service.add("motor");
//				}
//				if (companyRegistered.getEng() != null && companyRegistered.getEng()) {
//					service.add("eng");
//				}
//				if (companyRegistered.getFire() != null && companyRegistered.getFire()) {
//					service.add("fire");
//				}
//				if (companyRegistered.getMarine_cargo() != null && companyRegistered.getMarine_cargo()) {
//					service.add("marine cargo");
//				}
//				if (companyRegistered.getMisc() != null && companyRegistered.getMisc()) {
//					service.add("misc");
//				}
//				if (companyRegistered.getOther() != null && companyRegistered.getOther()) {
//					service.add("other");
//				}
//				authDetails.setService(service);
				
				Efficiency efficiency = efficiencyRepo.findTopByUserNameOrderByEfficiencyIdDesc(registered.getCompanyRegGenId());
				if(efficiency!=null) {
					
					if(efficiency.getPlan()!=null) {
						Set<String> features = planFeatureMappingRepo
						        .getPlanFeatures(efficiency.getPlan().getPricingGenId())
						        .stream()
						        .map(FeatureMaster::getFeatureCode)
						        .collect(Collectors.toSet());

								List<UserFeatureOverride> overrides =
										userFeatureOverrideRepo.findByCompanyGenId(registered.getCompanyRegGenId());
							
								for (UserFeatureOverride override : overrides) {
							
								    String code = override.getFeature().getFeatureCode();
							
								    if (!override.getAccessGrant()) {
								    	features.remove(code);      // Revoke
								    }
								    else {
								    	features.add(code);
								    }
								}
								
								authDetails.setService(features);
					}
				}

//				Change -- Parikshit -- Start

				List<CattleDashboardModel> cattleDashboardModelList = cattleIntimationDetailsRepo
						.findCattleDashboardBySurveyor(authDetails.getUserName(), authDetails.getCompanyGenId());

				map.put("CattleSurveyorDashboard", cattleDashboardModelList);

//					Change -- Parikshit -- end

//					Change -- Aman -- Start
//					List <UserSurveyorBasicDetails> userData=userSurveyorBasicDetailsRepo.findIncompleteDocs(authDetails.getUserName(), registered.getCompanyRegGenId());
				List<UserSurveyorBasicDetails> userData = userSurveyorBasicDetailsRepo
						.findBySurveyorEmailAndCompanyGenIdAndSelfSurveyAndCurrentStatusInOrderByInsuranceClaimIdDesc(
								authDetails.getUserName(), registered.getCompanyRegGenId());
				List<ApplicationDashboardModel> modelList = userData.stream().map(data -> {
					ApplicationDashboardModel model = new ApplicationDashboardModel();
					BeanUtils.copyProperties(data, model);
					return model;
				}).collect(Collectors.toList());
//						authDetails.setPhotoDocId(registered.getPhotoGraphDocUniqueId());
//					Change -- Aman -- End

				map.put("SurveyorDashboard", modelList);

				log.info("Saving Credential details by IN Login History Table Method " + methodName
						+ " ... Model Details are :- " + authDetails);
				String isSucces = "Y";
				saveUserLoginHistory(authDetails, isSucces);
				map.put("authDetails", authDetails);

				response.setData(map);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data save Successfully");

			}

			else {

				String isSucces = "N";
				saveUserLoginHistory(authDetails, isSucces);
				authDetails.setAccessLogin(false);
				map.put("authDetails", authDetails);
				response.setData(map);
				response.setMessage("Invalid user or Password..");
			}
		} catch (Exception e) {
			log.error("An error occurred while authenticate the Credential entered by the user: " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel authenticateForGuestUser(GuestUserModel authDetails) {
		boolean islogin = false; // Initialize islogin to false

		// Validate input
		if (authDetails == null || authDetails.getEmail() == null || authDetails.getEmail().isEmpty()
				|| authDetails.getPassword() == null || authDetails.getPassword().isEmpty()) {
			log.warn("Authentication failed: Email or Password is missing for input {}", authDetails);
			ResponseModel response = new ResponseModel();
			response.setMessage("Email and Password are required");
			response.setHttpStatus("400"); // Bad Request
			response.setData(null);
			response.setName("Authentication");
			response.setLogin(islogin); // Set islogin in response
			return response;
		}

		try {
			// Find user by email
			log.debug("Attempting to find user with email: {}", authDetails.getEmail());
			Optional<GuestUserDetails> userOptional = guestUserRepository.findByEmail(authDetails.getEmail());

			// Check if user exists
			if (userOptional.isEmpty()) {
				log.warn("User not found for email: {}", authDetails.getEmail());
				ResponseModel response = new ResponseModel();
				response.setMessage("User not found");
				response.setHttpStatus("404"); // Not Found
				response.setData(null);
				response.setName("Authentication");
				response.setLogin(islogin); // Set islogin in response
				return response;
			}

			GuestUserDetails user = userOptional.get();

			// Verify password (assuming plain text; use PasswordEncoder in production)
			if (!user.getPassword().equals(authDetails.getPassword())) {
				log.warn("Invalid password attempt for email: {}", authDetails.getEmail());
				ResponseModel response = new ResponseModel();
				response.setMessage("Invalid password");
				response.setHttpStatus("401"); // Unauthorized
				response.setData(null);
				response.setName("Authentication");
				response.setLogin(islogin); // Set islogin in response
				return response;
			}

			// Update count and timestamp
			user.setCount(user.getCount() + 1);
			user.setUpdatedDate(new Timestamp(System.currentTimeMillis()));
			guestUserRepository.save(user);
			log.info("User authenticated successfully for email: {}. Count updated to: {}", authDetails.getEmail(),
					user.getCount());

			// Set islogin to true for successful authentication
			islogin = true;

			// Create response data
			GuestUserModel responseData = new GuestUserModel();
			responseData.setEmail(user.getEmail());
			responseData.setMobile(user.getMobile());
			responseData.setVehicleNo(user.getVehicleNo());
			responseData.setCompanyName(user.getCompanyName());
			responseData.setCount(user.getCount());

			// Create successful response
			ResponseModel response = new ResponseModel();
			response.setMessage("Authentication successful");
			response.setHttpStatus("200"); // OK
			response.setData(responseData);
			response.setName("Authentication");
			response.setLogin(islogin); // Set islogin in response
			log.debug("Response prepared for successful authentication: {}", response);
			return response;

		} catch (Exception e) {
			log.error("Authentication failed for email: {} due to server error: {}", authDetails.getEmail(),
					e.getMessage(), e);
			ResponseModel response = new ResponseModel();
			response.setMessage("Authentication Error : " + e.getLocalizedMessage());
			// response.setMessage("Authentication failed due to server error");
			response.setHttpStatus("500"); // Internal Server Error
			response.setData(null);
			response.setName("Authentication");
			response.setLogin(islogin); // Set islogin in response
			return response;
		}
	}

	@Override
	public ResponseModel getAllCounts() {

		ResponseModel response = new ResponseModel();

		try {
			Map<String, Object> data = new HashMap<>();

			// 🔥 Store counts once (performance boost)
			long motorCount = userSurveyorBasicDetailsRepo.count();
			long cattleCount = cattleIntimationDetailsRepo.count();
			long completedMotor = userSurveyorBasicDetailsRepo.countByCurrentStatus(26);
			long completedCattle = cattleIntimationDetailsRepo.countByCurrentStatus(26);
//        long totalDownloads = appDownloadsRepo.getTotalDownloads();
			Long totalDownloads = null;
			String apkVersion = "";
			List<CommonInfo> commonInfoList = appDownloadsRepo.findAll();

			if (commonInfoList != null && !commonInfoList.isEmpty() && commonInfoList.get(0) != null) {
				totalDownloads = commonInfoList.get(0).getTotalDownloads();
				apkVersion = commonInfoList.get(0).getApkVersion();
			}

			// ✅ Use values
			data.put("totalCases", motorCount + cattleCount);
			data.put("totalMotorCases", motorCount);
			data.put("totalCattleCases", cattleCount);
			data.put("totalRegistrations", registeredRepo.count());
			data.put("totalCasesCompleted", completedMotor + completedCattle);
			data.put("totalAppDownloads", totalDownloads);
			data.put("apkVersion", apkVersion);

			response.setHttpStatus("SUCCESS");
			response.setMessage("Data fetched successfully");
			response.setData(data);

		} catch (Exception e) {
			response.setHttpStatus("FAILURE");
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error while fetching data");
			response.setData(null);
		}

		return response;
	}

@Override
public ResponseModel getCreditHistory(String userName) {
	String methodName = "getCreditHistory";
	ResponseModel response = new ResponseModel();

	try {
		log.info("Finding credit history by userName:" + userName + "  Method Name" + methodName + " Class : " + this.getClass());
		List<Efficiency> efficiencyList = efficiencyRepo.findByUserNameOrderByEfficiencyIdDesc(userName);
		if(efficiencyList!=null && !efficiencyList.isEmpty()) {
			
			
			Efficiency efficiency=efficiencyList.get(0);
			
			if(efficiency.getPlan()!=null) {
				Set<String> features = planFeatureMappingRepo
				        .getPlanFeatures(efficiency.getPlan().getPricingGenId())
				        .stream()
				        .map(FeatureMaster::getFeatureCode)
				        .collect(Collectors.toSet());

						List<UserFeatureOverride> overrides =
								userFeatureOverrideRepo.findByCompanyGenId(userName);
					
						for (UserFeatureOverride override : overrides) {
					
						    String code = override.getFeature().getFeatureCode();
					
						    if (!override.getAccessGrant()) {
						    	features.remove(code);      // Revoke
						    }
						    else {
						    	features.add(code);
						    }
						}
						
						efficiency.setFeatures(features);	
			}
			
			
			
			response.setData(efficiencyList);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data fetched Successfully");

			log.info("Respond : data founded successfully for userName: " + userName
					+ "  Method Name" + methodName + " Class : " + this.getClass());
		}else {
			log.info("Respond : No Data Found for userName: " + userName
					+ "  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.NO_CONTENT);
			response.setMessage("No Data Found");
		}
		
	} catch (Exception e) {
		log.error("An error occurred while Finding credit history by userName: " + e.getMessage(),
				"  Method Name" + methodName + " Class : " + this.getClass());
		response.setMessage("Error : " + e.getLocalizedMessage());
		response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
	}
	return response;
}

	@Override
	public ResponseModel updateUserCredit(String userName, long assignedCredit) {
		String methodName = "updateUserCredit";
		ResponseModel response = new ResponseModel();

		try {
			log.info("update User credit by userName:" + userName + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			Registered registered = registeredRepo.findByUserName(userName);
			if (registered != null) {

				Efficiency efficiency = new Efficiency();

				efficiency.setAssignedCredit(assignedCredit);
				efficiency.setCompanyRegGenId(registered.getCompanyRegGenId());
				efficiency.setUsedCredit(0);
				efficiency.setUserName(userName);
				efficiency.setTat(0);

				Efficiency savedEfficiency = efficiencyRepo.save(efficiency);
				response.setData(savedEfficiency);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("User Credit Updated Successfully");

				log.info("Respond : User credit updated successfully by userName: " + userName + "  Method Name"
						+ methodName + " Class : " + this.getClass());
			} else {
				log.info("Respond : No user Found by userName: " + userName + "  Method Name" + methodName + " Class : "
						+ this.getClass());
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No Data Found");
			}

		} catch (Exception e) {
			log.error("An error occurred while updaing user credit by userName: " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		}
		return response;
	}

	@Override
	public ResponseModel brandingDetails() {
		String methodName = "brandingDetails";
		ResponseModel response = new ResponseModel();

		try {
			log.info("fetching banding details Method Name" + methodName + " Class : "
					+ this.getClass());
			
			Branding branding=brandingRepo.findFirstByIsActiveOrderByBrandingGenIdDesc(true);
			
			if(branding==null) {
				response.setMessage("No active branding details found");
				response.setHttpStatus(HttpStatus.NO_CONTENT);
			}
			
			response.setData(branding);
			response.setMessage("Successfully fetched branding details");
			response.setHttpStatus(HttpStatus.OK);
			
		} catch (Exception e) {
			log.error("An error occurred while fetching branding details " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
		}
		return response;
	}
}

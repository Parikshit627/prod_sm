package com.insuretech.auth.serviceImpl;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.insuretech.auth.constant.CommonConstants;
import com.insuretech.auth.entity.CompanyRegistered;
import com.insuretech.auth.entity.Efficiency;
import com.insuretech.auth.entity.GuestUserDetails;
import com.insuretech.auth.entity.ReferenceNoCounter;
import com.insuretech.auth.entity.RegistationCounter;
import com.insuretech.auth.entity.Registered;
import com.insuretech.auth.entity.ServicesProvided;
import com.insuretech.auth.entity.UserBranch;
import com.insuretech.auth.entity.UserInsurenceCompanyDetail;
import com.insuretech.auth.helper.QueryConstants;
import com.insuretech.auth.model.AllModuleRequestResponseModel;
import com.insuretech.auth.model.AllModuleRequestsModel;
import com.insuretech.auth.model.AllModuleResponseModel;
import com.insuretech.auth.model.GuestUserModel;
import com.insuretech.auth.model.ResponseModel;
import com.insuretech.auth.model.SaveUserRegistrationModel;
import com.insuretech.auth.service.RegistrationService;
import com.insuretech.auth.util.CryptoUtil;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import jakarta.persistence.TypedQuery;
import lombok.extern.slf4j.Slf4j;
import com.insuretech.auth.repo.CompanyBankAccountRepo;//abhi
import com.insuretech.auth.entity.CompanyBankAccount;//abhi
import com.insuretech.auth.model.BankAccountModel;//abhi
import org.springframework.transaction.annotation.Transactional;//abhi

@Slf4j
@Service
public class RegistrationServiceImpl extends AbstractMasterRepository implements RegistrationService {

//	Logger log = LoggerFactory.getLogger(RegistrationServiceImpl.class);

	@Autowired
	private EntityManager entityManager;
	@Autowired
	private PasswordEncoder passwordEncoder;
	@Autowired
	private CompanyBankAccountRepo companyBankAccountRepo;//abhi

	@Override
	@Transactional(rollbackFor = Exception.class)
	public ResponseModel saveCompanyRegistration(SaveUserRegistrationModel saveUserRegistrationModel) {
		String methodName = "saveCompanyRegistration";
		ResponseModel response = new ResponseModel();
		String professionalType = saveUserRegistrationModel.getProfessionalType();
		try {
			log.info("Saving Company registration for email id: " + saveUserRegistrationModel.getEmailId()
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			saveUserRegistrationModel = initializeAndUpdateCounters(saveUserRegistrationModel);

			CompanyRegistered companyRegistered = new CompanyRegistered();
			BeanUtils.copyProperties(saveUserRegistrationModel, companyRegistered);

			try {
				if (saveUserRegistrationModel.getLogoUUID() != null) {
					companyRegistered.setLogoFlag(true);
				} else {
					companyRegistered.setLogoFlag(false);

				}
			} catch (Exception e) {
				log.warn("Error Occur... while save the Company Logo " + e.getMessage() + " class :" + getClass());
				response.setMessage("Error : " + e.getLocalizedMessage());
			}

//			companyRegistered.setCompanyGenId(generateRefrenceNo(saveUserRegistrationModel));
			companyRegistered.setCompanyGenId(saveUserRegistrationModel.getEmailId());
			companyRegistered.setCreatedDate(new Timestamp(System.currentTimeMillis()));
			companyRegistered.setCompanyType(saveUserRegistrationModel.getCompanyType());
			companyRegistered.setOtherPhoneNo(saveUserRegistrationModel.getOtherPhoneNo());

			if (saveUserRegistrationModel.getService() != null) {

				for (String serviceId : saveUserRegistrationModel.getService()) {
					if (serviceId.equalsIgnoreCase(CommonConstants.MOTOR_SERVICE)) {
						companyRegistered.setMoter(true);
					}
					if (serviceId.equalsIgnoreCase(CommonConstants.ENG_SERVICE)) {
						companyRegistered.setEng(true);
					}
					if (serviceId.equalsIgnoreCase(CommonConstants.FIRE_SERVICE)) {
						companyRegistered.setFire(true);
					}
					if (serviceId.equalsIgnoreCase(CommonConstants.MARINE_CARGO_SERVICE)) {
						companyRegistered.setMarine_cargo(true);
					}
					if (serviceId.equalsIgnoreCase(CommonConstants.MISC_SERVICE)) {
						companyRegistered.setMisc(true);
					}
					if (serviceId.equalsIgnoreCase(CommonConstants.OTHER_SERVICE)) {
						companyRegistered.setOther(true);
					}
					if (serviceId.equalsIgnoreCase(CommonConstants.ANALYTICS_SERVICE)) {
						companyRegistered.setAnalytics(true);
					}
					if (serviceId.equalsIgnoreCase(CommonConstants.ACCOUNT_SERVICE)) {
						companyRegistered.setAccount(true);
					}
				}

			}
			
			
			String encodedPassword = passwordEncoder
			        .encode(saveUserRegistrationModel.getPassword());
			
			companyRegistered.setPassword(encodedPassword);
			companyRegistered = companyRegisteredRepo.save(companyRegistered);

			log.info(
					"Request : Generating Admin login Credetials for Company Id: " + companyRegistered.getCompanyGenId()
							+ "  Method Name" + methodName + " Class : " + this.getClass());
			
			Registered registered = generateAdminRegistration(
			        companyRegistered,
			        encodedPassword,
			        professionalType,
			        saveUserRegistrationModel);

			response.setData(registered);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data save Successfully");

			log.info("Respond : data save successfully for email id  : " + saveUserRegistrationModel.getEmailId()
					+ "  Method Name" + methodName + " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("Saving Company registration for email id: " + saveUserRegistrationModel.getEmailId()
					+ e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Transactional(rollbackFor = Exception.class)
	private Registered generateAdminRegistration(CompanyRegistered companyRegistered, String authPassword,
			String professionalType,SaveUserRegistrationModel saveUserRegistrationModel) {
		String methodName = "generateAdminRegistration";
		Registered registered = new Registered();

		try {
			log.info("Generating Admin login Credetials for Company Id: " + companyRegistered.getCompanyGenId()
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			BeanUtils.copyProperties(companyRegistered, registered);
			// RESTORE DROPPED PERSONAL DETAILS
			if (saveUserRegistrationModel.getAadharNumber() != 0) {
					registered.setAadharNumber(saveUserRegistrationModel.getAadharNumber());
			}
			if (saveUserRegistrationModel.getGender() != null) {
					registered.setGender(saveUserRegistrationModel.getGender());
			}
			registered.setAuthPassword(authPassword);
			registered.setUserName(companyRegistered.getCompanyGenId());
			registered.setProfessionalType(CommonConstants.COMPANY_PROFESSIONAL_TYPE);
			registered.setRoleId(CommonConstants.ADMIN_ROLE);
			registered.setRegistrationBy(CommonConstants.REGISTERD_BY_COMPANY);
			registered.setCreatedDate(new Timestamp(System.currentTimeMillis()));
			registered.setCompanyRegGenId(companyRegistered.getCompanyGenId());
			registered.setCompanyRegGenId(companyRegistered.getCompanyGenId());
			registered.setOtherPhoneNo(companyRegistered.getOtherPhoneNo());
			registered.setLocked(false);

			if (professionalType == null || professionalType.trim().equalsIgnoreCase("")) {
				registered.setRoleId(CommonConstants.ADMIN_ROLE);
				registered.setRegistrationBy(CommonConstants.REGISTERD_BY_COMPANY);
			} else if (professionalType.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_Individual_Surveyor)) {
				registered.setRoleId(CommonConstants.Individual_Surveyor_ROLE);
				registered.setRegistrationBy(CommonConstants.REGISTERD_BY_SELF);

				// Change -- Aman -- Start
//			} else if (professionalType.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_LICENSED_SURVEY)) {
//				registered.setRoleId(CommonConstants.LICENSED_SURVEY_ROLE);
//
//			} else if (professionalType.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_SURVEY_MANAGEMENT)) {
//				registered.setRoleId(CommonConstants.SURVEY_MANAGEMENT_ROLE);
//
//			} else if (professionalType.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_BACK_OFFICE)) {
//				registered.setRoleId(CommonConstants.BACK_OFFICE_ROLE);
			}
			// Change -- Aman -- End

			log.info("Saving efficency for this Admin userId : " + registered.getUserName() + "  Method Name"
					+ methodName + " Class : " + this.getClass());

			Efficiency efficiency = new Efficiency();
			efficiency.setUserName(registered.getUserName());
			efficiency.setAssignedCredit(CommonConstants.Assigned_Credit);
			efficiency.setUsedCredit(0l);
			efficiency.setCreatedDate(new Timestamp(System.currentTimeMillis()));
			efficiency.setTat(0l);
			efficiency.setCompanyRegGenId(companyRegistered.getCompanyGenId());

			efficiencyRepo.save(efficiency);

			log.info("Data save successfully for this Admin userId : " + registered.getUserName() + "  Method Name"
					+ methodName + " Class : " + this.getClass());

			registeredRepo.save(registered);

			log.info("Respond : data save successfully for Admin login Credetials for Company Id: "
					+ companyRegistered.getCompanyGenId() + "  Method Name" + methodName + " Class : "
					+ this.getClass());

		} catch (Exception e) {
			log.error(
					"Error occured while Generating Admin login Credetials for Company Id: "
							+ companyRegistered.getCompanyGenId() + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
		}
		return registered;
	}

//	private String generateRefrenceNo(SaveUserRegistrationModel saveUserRegistrationModel) {
//		String methodName = "generateRefrenceNo";
//		String refrenceNo = "";
//		try {
//			log.info("Generateting RefrenceNo by company Email Id: " + saveUserRegistrationModel.getEmailId()
//					+ "  Method Name" + methodName + " Class : " + this.getClass());
//
//			// Retrieve the top entry ordered by fileNo in descending order
//			CompanyRegistered topEntry = companyRegisteredRepo.findFirstByOrderByRegisteredIdDesc();
//
//			if (topEntry == null) {
//				refrenceNo = saveUserRegistrationModel.getFullName() + "/" + saveUserRegistrationModel.getState() + "/"
//						+ 0l;
//
//			} else {
//				refrenceNo = saveUserRegistrationModel.getFullName() + "/" + saveUserRegistrationModel.getState() + "/"
//						+ +topEntry.getRegisteredId();
//			}
//
//		} catch (Exception e) {
//			log.error(
//					"An error occurred while generate RefrenceNo by RefrenceNo by company Email Id:: "
//							+ saveUserRegistrationModel.getEmailId() + e.getMessage(),
//					"  Method Name" + methodName + " Class : " + this.getClass());
//		}
//		return refrenceNo;
//	}

	@Override
	@Transactional(rollbackFor = Exception.class)
	public ResponseModel saveAnotherRegistration(SaveUserRegistrationModel saveUserRegistrationModel) {
		String methodName = "saveAnotherRegistration";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Saving Another registration for email id: " + saveUserRegistrationModel.getEmailId()
					+ " For Role: " + saveUserRegistrationModel.getProfessionalType() + " Method Name" + methodName
					+ " Class : " + this.getClass());

//			Change -- Aman -- Start
			if (!saveUserRegistrationModel.getProfessionalType()
					.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_BACK_OFFICE)
					&& !saveUserRegistrationModel.getProfessionalType()
							.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_INITIATOR)
					&& !saveUserRegistrationModel.getProfessionalType()
							.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_REPORTING_USER)
					&& !saveUserRegistrationModel.getProfessionalType()
							.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_SURVEYOR)) {
				// Change -- Aman -- End
				saveUserRegistrationModel = initializeAndUpdateCounters(saveUserRegistrationModel);
			}

			Registered registered = new Registered();
			BeanUtils.copyProperties(saveUserRegistrationModel, registered);
			try {
				if (saveUserRegistrationModel.getLogoUUID() != null) {
					registered.setLogoFlag(true);
				} else {
					registered.setLogoFlag(false);

				}
			} catch (Exception e) {
				log.warn("Error Occur... while save the Company Logo " + e.getMessage() + " class :" + getClass());
			}
			registered.setAuthPassword(saveUserRegistrationModel.getPassword());
			registered.setCreatedDate(new Timestamp(System.currentTimeMillis()));
			registered.setUserName(saveUserRegistrationModel.getEmailId());
			registered.setOtherPhoneNo(saveUserRegistrationModel.getOtherPhoneNo());
			registered.setLocked(false);
			if (saveUserRegistrationModel.getProfessionalType()
					.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_Individual_Surveyor)) {
				registered.setRoleId(CommonConstants.Individual_Surveyor_ROLE);
				registered.setRegistrationBy(CommonConstants.REGISTERD_BY_SELF);
				// Change -- Aman -- Start
			} else if (saveUserRegistrationModel.getProfessionalType()
					.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_INITIATOR)) {
				registered.setRoleId(CommonConstants.INITIATOR_ROLE);

			} else if (saveUserRegistrationModel.getProfessionalType()
					.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_SURVEYOR)) {
				registered.setRoleId(CommonConstants.SURVEYOR_ROLE);

			} else if (saveUserRegistrationModel.getProfessionalType()
					.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_REPORTING_USER)) {
				registered.setRoleId(CommonConstants.REPORTING_USER);

			} else if (saveUserRegistrationModel.getProfessionalType()
					.equalsIgnoreCase(CommonConstants.PROFESSIONAL_TYPE_BACK_OFFICE)) {
				registered.setRoleId(CommonConstants.BACK_OFFICE_ROLE);

			}
			// Change -- Aman -- End

			log.info("Saving efficency for this Another userId : " + registered.getUserName() + " For Role: "
					+ saveUserRegistrationModel.getProfessionalType() + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			Efficiency efficiency = new Efficiency();
			efficiency.setUserName(saveUserRegistrationModel.getEmailId());
			efficiency.setCompanyRegGenId(registered.getCompanyRegGenId());
			efficiency.setAssignedCredit(CommonConstants.Assigned_Credit);
			efficiency.setUsedCredit(0l);
			efficiency.setCreatedDate(new Timestamp(System.currentTimeMillis()));
			efficiency.setTat(0l);

			efficiencyRepo.save(efficiency);

			log.info("Data save successfully for this Another userId : " + registered.getUserName() + " For Role: "
					+ saveUserRegistrationModel.getProfessionalType() + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			Registered savedRegistered = registeredRepo.save(registered);

			if (saveUserRegistrationModel.getBranchIdList() != null
					&& !saveUserRegistrationModel.getBranchIdList().isEmpty()) {
				for (Long branchId : saveUserRegistrationModel.getBranchIdList()) {
					UserBranch userBranch = new UserBranch();
					userBranch.setCompanyRegGenId(saveUserRegistrationModel.getCompanyRegGenId());
					userBranch.setRegId(savedRegistered.getRegId());
					userBranch.setBranchGenId(branchId);
					userBranch.setCreatedBY(saveUserRegistrationModel.getCompanyRegGenId());
					userBranch.setCreatedDtm(new Timestamp(System.currentTimeMillis()));

					userBranchRepo.save(userBranch);
				}

			}
			response.setData(registered);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data save Successfully");

			log.info("Respond : data Another successfully for email id  : " + saveUserRegistrationModel.getEmailId()
					+ " For Role: " + saveUserRegistrationModel.getProfessionalType() + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error(
					"Saving Another registration for email id: " + saveUserRegistrationModel.getEmailId()
							+ " For Role: " + saveUserRegistrationModel.getProfessionalType() + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel findDuplicateByEmail(String emailId) {
		String methodName = "findDuplicateByEmail";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Finding details present in db for registration for email id: " + emailId + "  Method Name"
					+ methodName + " Class : " + this.getClass());

			Registered registered = registeredRepo.findByEmailId(emailId);
			if (registered != null) {
				response.setHttpStatus(HttpStatus.CONFLICT); // 409 Conflict
				response.setMessage("Email already registered. Please use a different email address.");
			} else {
				response.setHttpStatus(HttpStatus.OK); // 200 OK
				response.setMessage("Email is available for registration.");
			}

			log.info("Respond : data founded successfully for email id  : " + emailId + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while Finding duplicate by email id: " + emailId + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel findDuplicateByPhone(long phoneNo) {
		String methodName = "findDuplicateByPhone";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Finding details present in db for registration for phone No: " + phoneNo + "  Method Name"
					+ methodName + " Class : " + this.getClass());

			Registered registered = registeredRepo.findByPhoneNo(phoneNo);
			if (registered != null) {
				response.setHttpStatus(HttpStatus.CONFLICT); // 409 Conflict
				response.setMessage("Phone Number already registered. Please use a different email address.");
			} else {
				response.setHttpStatus(HttpStatus.OK); // 200 OK
				response.setMessage("Phone Number is available for registration.");
			}

			log.info("Respond : data founded successfully for phone No: " + phoneNo + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while Finding duplicate by phone No: " + phoneNo + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	@Transactional
	public ResponseModel upadateRegistrationDetails(
	        SaveUserRegistrationModel saveUserRegistrationModel) {
		String methodName = "upadateRegistrationDetails";
		ResponseModel response = new ResponseModel();

		try {
			log.info("upadate Registration Details for email id: " + saveUserRegistrationModel.getEmailId() + "For "
					+ saveUserRegistrationModel.getUpdateFor() + "  Method Name" + methodName + " Class : "
					+ this.getClass());
			if (saveUserRegistrationModel.getUpdateFor().equalsIgnoreCase(CommonConstants.UPDATE_OWN_PROFILE)) {
				Registered registered = registeredRepo.findByUserNameAndCompanyRegGenId(
						saveUserRegistrationModel.getUserName(), saveUserRegistrationModel.getCompanyRegGenId());
				saveUserRegistrationModel.setProfessionalType(registered.getProfessionalType());
				saveUserRegistrationModel.setGender(registered.getGender());
				saveUserRegistrationModel.setUserName(registered.getUserName());
				BeanUtils.copyProperties(saveUserRegistrationModel, registered);
				registered.setUpdatedDate(new Timestamp(System.currentTimeMillis()));
				try {
					Integer count = registered.getUpdateCount();
					if (count == null || count == 0) {
						registered.setUpdateCount(1);
					} else {
						registered.setUpdateCount(count + 1);
					}
				} catch (Exception e) {
					// TODO: handle exception
				}

				registeredRepo.save(registered);
			} else if (saveUserRegistrationModel.getUpdateFor()
					.equalsIgnoreCase(CommonConstants.UPDATE_COMPANY_PROFILE)) {
				CompanyRegistered companyRegistered = companyRegisteredRepo
						.findByCompanyGenId(saveUserRegistrationModel.getCompanyRegGenId());
				BeanUtils.copyProperties(saveUserRegistrationModel, companyRegistered);
				companyRegistered.setUpdatedDate(new Timestamp(System.currentTimeMillis()));
				try {
					Integer count = companyRegistered.getUpdateCount();
					if (count == null || count == 0) {
						companyRegistered.setUpdateCount(1);
					} else {
						companyRegistered.setUpdateCount(count + 1);
					}
				} catch (Exception e) {
					// TODO: handle exception
				}
				companyRegisteredRepo.save(companyRegistered);
				
				//abhistart
				if (saveUserRegistrationModel.getBankAccounts() != null) {

				    companyBankAccountRepo.deleteByCompanyGenId(
				        saveUserRegistrationModel.getCompanyRegGenId()
				    );

				    for (BankAccountModel bank : saveUserRegistrationModel.getBankAccounts()) {

				        CompanyBankAccount account = new CompanyBankAccount();

				        account.setCompanyGenId(
				            saveUserRegistrationModel.getCompanyRegGenId()
				        );
				        account.setBankName(bank.getBankName());
				        account.setIfscCode(bank.getIfscCode());
				        account.setAccountNumber(bank.getAccountNumber());
				        account.setCreatedDate(new Timestamp(System.currentTimeMillis()));
				        account.setUpdatedDate(new Timestamp(System.currentTimeMillis()));
				       

				        companyBankAccountRepo.save(account);
				    }
				}//abhiend

				try {
					Registered registeredchangeComp = registeredRepo.findByUserNameAndCompanyRegGenId(
							saveUserRegistrationModel.getUserName(), saveUserRegistrationModel.getCompanyRegGenId());
					registeredchangeComp.setLicenseNumber(saveUserRegistrationModel.getLicenseNumber());
					registeredchangeComp.setLicenseValidity(saveUserRegistrationModel.getLicenseValidity());
					registeredchangeComp.setPhoneNo(saveUserRegistrationModel.getPhoneNo());
					registeredchangeComp.setEmailId(saveUserRegistrationModel.getEmailId());
					registeredchangeComp.setUserName(saveUserRegistrationModel.getEmailId());
					registeredchangeComp.setBankName(saveUserRegistrationModel.getBankName());
					registeredchangeComp.setIfscCode(saveUserRegistrationModel.getIfscCode());
					registeredchangeComp.setAccountNumber(saveUserRegistrationModel.getAccountNumber());

					registeredRepo.save(registeredchangeComp);
					log.info("User registration updated successfully for user: {}, companyRegGenId: {}",
							saveUserRegistrationModel.getUserName(), saveUserRegistrationModel.getCompanyRegGenId());

				} catch (Exception e) {
					log.error("Error updating user registration for user: {}, companyRegGenId: {}. Exception: {}",
							saveUserRegistrationModel.getUserName(), saveUserRegistrationModel.getCompanyRegGenId(),
							e.getMessage(), e);
					response.setMessage("Error : " + e.getLocalizedMessage());
				}
			}

			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data Update Successfully");

			log.info("Respond : data updated successfully for email id: " + saveUserRegistrationModel.getEmailId()
					+ "For " + saveUserRegistrationModel.getUpdateFor() + "  Method Name" + methodName + " Class : "
					+ this.getClass());

		} catch (Exception e) {
			log.error(
					"An error occurred while upadate Registration Details for email id: "
							+ saveUserRegistrationModel.getEmailId() + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel findRegistrationDetails(String userName, String companyRegGenId) {
		String methodName = "findRegistrationDetails";
		ResponseModel response = new ResponseModel();
		Map<String, Object> map = new HashMap<String, Object>();

		try {
			log.info("Finding Registration Details by userName: " + userName + " And companyRegGenId: "
					+ companyRegGenId + "  Method Name" + methodName + " Class : " + this.getClass());
			Registered registered = new Registered();
			if (companyRegGenId.equalsIgnoreCase("null") || companyRegGenId == null) {
				registered = registeredRepo.findByUserName(userName);

			} else {
				registered = registeredRepo.findByUserNameAndCompanyRegGenId(userName, companyRegGenId);

				CompanyRegistered companyRegistered = companyRegisteredRepo.findByCompanyGenId(companyRegGenId);
//				if (companyRegistered != null) {
				if (companyRegistered != null) {

				    if (companyRegistered.getGstNumber() != null
				            && !companyRegistered.getGstNumber().trim().equals("")) {

				        String stateCode = companyRegistered.getGstNumber().substring(0, 2);
				        companyRegistered.setStateCode(stateCode);
				    }

				    map.put("companyRegistered", companyRegistered);
				}

				// Bank accounts separately fetch 
				List<CompanyBankAccount> bankAccounts =
				        companyBankAccountRepo.findByCompanyGenId(companyRegGenId);

				map.put("bankAccounts", bankAccounts);
			}
			map.put("registered", registered);

			response.setData(map);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data Update Successfully");

			log.info("Respond : data getted successfully for userName: " + userName + " And companyRegGenId: "
					+ companyRegGenId + "  Method Name" + methodName + " Class : " + this.getClass());

		} catch (Exception e) {
			log.error(
					"An error occurred while Finding Registration Details by userName: " + userName
							+ " And companyRegGenId: " + companyRegGenId + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel getAllService() {
		String methodName = "getAllService";
		ResponseModel response = new ResponseModel();
		Map<String, Object> map = new HashMap<String, Object>();

		try {
			log.info("Request : Fetching All services " + "  Method Name" + methodName + " Class : " + this.getClass());

			List<ServicesProvided> servicesProvidedList = servicesProvidedRepo.findAll();
			if (servicesProvidedList == null || servicesProvidedList.isEmpty()) {
				log.info("Respond : No data found " + "  Method Name" + methodName + " Class : " + this.getClass());
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No data found");
				return response;

			}
			map.put("service", servicesProvidedList);
			response.setData(map);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data Found");

			log.info("Respond : data getted successfully " + "  Method Name" + methodName + " Class : "
					+ this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while Fetching All services : " + e.getMessage() + "  Method Name" + methodName
					+ " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel getUserByBranch(Long branchId, String companyGenId, String professionalType) {
		String methodName = "getUserBranch";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Fetching " + "  Method Name" + methodName + " Class : " + this.getClass());

			if (branchId == null || companyGenId == null || companyGenId.trim().equals("")) {
				log.info("Respond : Invalid Parameter " + "  Method Name" + methodName + " Class : " + this.getClass());
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid Parameter");
				return response;
			}

			String sql = "select r.reg_id,r.full_name,r.email_id,r.professional_type,r.phone_no from insuredb.registered r left join insuredb.user_branch ub on r.reg_id=ub.reg_id "
					+ " WHERE ub.branch_gen_id ='" + branchId + "' and ub.company_reg_gen_id='" + companyGenId
					+ "' and LOWER(r.professional_type)= LOWER('" + professionalType + "') and r.locked!=true ;";

			Query query = entityManager.createNativeQuery(sql);
			// Retrieve the result list
			List<Object[]> results = query.getResultList();
			List<Object> branchList = new ArrayList<>();

			// Iterate through the results and extract the necessary details
			for (Object[] row : results) {
				Map<String, Object> userDetails = new HashMap<>();
				userDetails.put("regId", row[0]);
				userDetails.put("fullName", (String) row[1]);
				userDetails.put("emailId", (String) row[2]);
				userDetails.put("professionalType", (String) row[3]);
				userDetails.put("phoneNo", row[4]);
				branchList.add(userDetails);
			}

			if (branchList == null || branchList.isEmpty()) {
				log.info("Respond : No data found " + "  Method Name" + methodName + " Class : " + this.getClass());
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No data found");
				return response;

			}
			response.setData(branchList);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data Found");

			log.info("Respond : data fetched successfully " + "  Method Name" + methodName + " Class : "
					+ this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while Fetching user by branch : " + e.getMessage() + "  Method Name"
					+ methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel getUserByCompanyGenId(String companyGenId, String professionalType) {
		String methodName = "getUserByCompanyGenId";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Fetching " + "  Method Name" + methodName + " Class : " + this.getClass());

			if (companyGenId == null || companyGenId.trim().equals("")) {
				log.info("Respond : Invalid Parameter " + "  Method Name" + methodName + " Class : " + this.getClass());
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid Parameter");
				return response;
			}

			String sql = "select DISTINCT r.reg_id,r.full_name,r.email_id,r.professional_type,r.phone_no,c.full_name as company_name,r.locked\r\n"
					+ "from insuredb.registered r \r\n" + "left join insuredb.user_branch ub on r.reg_id=ub.reg_id \r\n"
					+ "left join insuredb.company_registered c on r.company_reg_gen_id=c.company_gen_id "
					+ " WHERE ub.company_reg_gen_id='" + companyGenId + "' and LOWER(r.professional_type)= LOWER('"
					+ professionalType + "');";

			Query query = entityManager.createNativeQuery(sql);
			// Retrieve the result list
			List<Object[]> results = query.getResultList();
			List<Object> branchList = new ArrayList<>();

			// Iterate through the results and extract the necessary details
			for (Object[] row : results) {
				Map<String, Object> userDetails = new HashMap<>();
				userDetails.put("regId", row[0]);
				userDetails.put("fullName", (String) row[1]);
				userDetails.put("emailId", (String) row[2]);
				userDetails.put("professionalType", (String) row[3]);
				userDetails.put("phoneNo", row[4]);
				userDetails.put("companyName", (String) row[5]);
				userDetails.put("locked", row[6]);
				branchList.add(userDetails);
			}

			if (branchList == null || branchList.isEmpty()) {
				log.info("Respond : No data found " + "  Method Name" + methodName + " Class : " + this.getClass());
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No data found");
				return response;

			}
			response.setData(branchList);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data Found");

			log.info("Respond : data fetched successfully " + "  Method Name" + methodName + " Class : "
					+ this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while Fetching user by companyGenId : " + e.getMessage() + "  Method Name"
					+ methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel updateUserActiveStatus(Long regId, Boolean locked) {
		String methodName = "updateUserActiveStatus";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Updating user  " + "  Method Name" + methodName + " Class : " + this.getClass());

			if (regId == null || locked == null) {
				log.info("Respond : Invalid Parameter " + "  Method Name" + methodName + " Class : " + this.getClass());
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid Parameter");
				return response;
			}

			Registered user = registeredRepo.findById(regId).orElse(null);
			if (user == null) {
				log.info("Respond : No data found by regId : " + regId + "  Method Name" + methodName + " Class : "
						+ this.getClass());
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No data found");
				return response;
			}
			user.setLocked(locked);
			registeredRepo.save(user);
			response.setData(user);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("User Updated successfully");

			log.info("Respond : User Updated successfully by regId : " + regId + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("An error occurred while updating  user by regId : " + regId + e.getMessage() + "  Method Name"
					+ methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel saveGuestUser(GuestUserModel guestUserModel) {
		try {
			Optional<GuestUserDetails> optionalUser = guestUserRepository.findByEmailOrMobile(guestUserModel.getEmail(),
					guestUserModel.getMobile());

			GuestUserDetails user;
			Timestamp now = new Timestamp(System.currentTimeMillis());

			if (optionalUser.isPresent()) {
				user = optionalUser.get();

				if (guestUserModel.getVehicleNo() != null && !guestUserModel.getVehicleNo().isEmpty()) {
					// Only update vehicle number
					user.setVehicleNo(guestUserModel.getVehicleNo());
					user.setCompanyName(guestUserModel.getCompanyName());

				} else {
					// Update other fields if vehicle number is null or empty
					user.setPassword(guestUserModel.getPassword());
					user.setCount(guestUserModel.getCount());
					user.setUpdatedDate(now);
				}
			} else {
				// Create new user
				user = new GuestUserDetails();
				user.setEmail(guestUserModel.getEmail());
				user.setMobile(guestUserModel.getMobile());
				user.setPassword(guestUserModel.getPassword());
				user.setCount(guestUserModel.getCount());
				user.setCompanyName(guestUserModel.getCompanyName());
				user.setCreatedDate(now);
				user.setUpdatedDate(now);
				user.setVehicleNo(guestUserModel.getVehicleNo());
			}

			// Save the user object
			GuestUserDetails savedUser = guestUserRepository.save(user);

			ResponseModel response = new ResponseModel();
			response.setMessage(optionalUser.isPresent() ? "User updated successfully" : "User created successfully");
			response.setData(savedUser);
			response.setHttpStatus(200); // Or use HttpStatus.OK if you're returning it from a controller
			response.setName("guestUser");

			return response;

		} catch (Exception e) {
			e.printStackTrace();

			ResponseModel errorResponse = new ResponseModel();
			errorResponse.setMessage("Error : " + e.getLocalizedMessage());
			//errorResponse.setMessage("An error occurred while saving the user: " + e.getMessage());
			errorResponse.setData(null);
			errorResponse.setHttpStatus(500); // Internal Server Error
			errorResponse.setName("guestUser");

			return errorResponse;
		}
	}

	@Transactional(rollbackFor = Exception.class)
	private SaveUserRegistrationModel initializeAndUpdateCounters(SaveUserRegistrationModel saveUserRegistrationModel) {
		String methodName = "initializeAndUpdateCounters";
		String regCode = "SM";
		String formattedCounter = "";
		try {
			log.info(
					"initialize and updating counters " + "  Method Name" + methodName + " Class : " + this.getClass());

			RegistationCounter registationCounter = registationCounterRepo.findTopByOrderByCounterDesc();
			if (registationCounter == null) {
				registationCounter = new RegistationCounter();
				registationCounter.setCounter(1);
				registationCounter.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
				registationCounter.setCreatedBy(saveUserRegistrationModel.getEmailId());

			} else {
				registationCounter.setCounter(registationCounter.getCounter() + 1);
				registationCounter.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
				registationCounter.setUpdatedBy(saveUserRegistrationModel.getEmailId());
			}
			RegistationCounter savedRegistationCounter = registationCounterRepo.save(registationCounter);
			log.info("RegistationCounter saved successfully " + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			formattedCounter = String.format("%04d", savedRegistationCounter.getCounter());
			regCode = regCode.concat(formattedCounter);
			saveUserRegistrationModel.setRegCode(regCode);

			ReferenceNoCounter referenceNoCounter = new ReferenceNoCounter();
			referenceNoCounter.setCounter(0);
			referenceNoCounter.setRegCode(regCode);
			referenceNoCounter.setRegAbbreviation(saveUserRegistrationModel.getRegAbbreviation());
			referenceNoCounter.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
			referenceNoCounter.setCreatedBy(saveUserRegistrationModel.getEmailId());
			referenceNoCounter.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
			referenceNoCounter.setUpdatedBy(saveUserRegistrationModel.getEmailId());

			referenceNoCounterRepo.save(referenceNoCounter);
			log.info("ReferenceNoCounter saved successfully " + "  Method Name" + methodName + " Class : "
					+ this.getClass());

		} catch (Exception e) {
			log.error("error on -- initialize and updating and counter , Method Name" + methodName + " Class : "
					+ this.getClass());
			e.printStackTrace();
		}
		return saveUserRegistrationModel;
	}

	@Override
	public ResponseModel checkDuplicateAbbrevation(String abbrevation) {
		String methodName = "checkDuplicateAbbrevation";
		ResponseModel response = new ResponseModel();

		try {
			log.info("check Duplicate Abbrevation,  abbrevation :" + abbrevation + "  Method Name" + methodName
					+ " Class : " + this.getClass());

			List<Registered> registered = registeredRepo.findByRegAbbreviationIgnoreCase(abbrevation);
			if (registered == null || registered.isEmpty()) {
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Not Found Duplicate");
			} else {
				response.setHttpStatus(HttpStatus.CONFLICT);
				response.setMessage("CONFLICT --  Found Duplicate");
			}

		} catch (Exception e) {
			log.error("An error occurred while checking Duplicate Abbrevation" + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
			e.printStackTrace();
		}

		return response;
	}

	@Override
	public ResponseModel getCompanyRegistrationByCompanyRegGenId(String companyRegGenId) {
		String methodName = "getCompanyRegistration";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Find company Details by companyRegGenId :" + companyRegGenId + "  Method Name"
					+ methodName + " Class : " + this.getClass());

			CompanyRegistered companyRegistered = companyRegisteredRepo.findByCompanyGenId(companyRegGenId);
			if (companyRegistered != null) {
				SaveUserRegistrationModel saveUserRegistrationModel = new SaveUserRegistrationModel();
				List<String> service = new ArrayList<>();

				BeanUtils.copyProperties(companyRegistered, saveUserRegistrationModel, "password");

				if (companyRegistered.getMoter() != null && companyRegistered.getMoter()) {
					service.add("motor");
				}
				if (companyRegistered.getEng() != null && companyRegistered.getEng()) {
					service.add("eng");
				}
				if (companyRegistered.getFire() != null && companyRegistered.getFire()) {
					service.add("fire");
				}
				if (companyRegistered.getMarine_cargo() != null && companyRegistered.getMarine_cargo()) {
					service.add("marine cargo");
				}
				if (companyRegistered.getMisc() != null && companyRegistered.getMisc()) {
					service.add("misc");
				}
				if (companyRegistered.getOther() != null && companyRegistered.getOther()) {
					service.add("other");
				}
				saveUserRegistrationModel.setService(service);

				log.info("Request :Data fetched successfully - company Details by companyRegGenId :" + companyRegGenId
						+ "  Method Name" + methodName + " Class : " + this.getClass());
				response.setData(saveUserRegistrationModel);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data fetched successfully");
			} else {

				log.info("Request : Not Data Found in db - company Details by companyRegGenId :" + companyRegGenId
						+ "  Method Name" + methodName + " Class : " + this.getClass());

				response.setHttpStatus(HttpStatus.NOT_FOUND);
				response.setMessage(" Not Data Found");
			}

		} catch (Exception e) {
			log.error("An error occurred while Find company Details by companyRegGenId : " + companyRegGenId
					+ " ,error :" + e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());

		}

		return response;
	}

	@Override
	public ResponseModel getAllModuleRequests(AllModuleRequestsModel allModuleRequestsModel) {
		String methodName = "getAllModuleRequests";
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request : Find AllModuleRequests by companyRegGenId :" + allModuleRequestsModel.getCompanyGenId()
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			List<AllModuleRequestResponseModel> dashboardList = new ArrayList<>();

			// motor requests
			StringBuilder motorQuery = new StringBuilder(QueryConstants.MOTER_QUERY);
			StringBuilder motorCountQuery = new StringBuilder(QueryConstants.MOTER_COUNT_QUERY);

			// cattle request
			StringBuilder cattleBuilder = new StringBuilder(QueryConstants.CATTLE_QUERY);
			StringBuilder cattleCountQuery = new StringBuilder(QueryConstants.CATTLE_COUNT_QUERY);

			if (allModuleRequestsModel.getCompanyGenId() != null) {
				motorQuery.append(" where u.companyGenId = :companyGenId");
				cattleBuilder.append(" where u.companyGenId = :companyGenId");
				motorCountQuery.append(" where u.companyGenId = :companyGenId");
				cattleCountQuery.append(" where u.companyGenId = :companyGenId");
			}

			if (allModuleRequestsModel.getBranchIdList() != null
					&& !allModuleRequestsModel.getBranchIdList().isEmpty()) {
				motorQuery.append(" and u.branchId in (:branchId)");
				cattleBuilder.append(" and u.branchId in (:branchId)");
				motorCountQuery.append(" and u.branchId in (:branchId)");
				cattleCountQuery.append(" and u.branchId in (:branchId)");
			}

			if (allModuleRequestsModel.getSurveyorRegIdList() != null
					&& !allModuleRequestsModel.getSurveyorRegIdList().isEmpty()) {
				motorQuery.append(" and u.surveyorRegId in (:surveyorRegId)");
				cattleBuilder.append(" and u.surveyorRegId in (:surveyorRegId)");
				motorCountQuery.append(" and u.surveyorRegId in (:surveyorRegId)");
				cattleCountQuery.append(" and u.surveyorRegId in (:surveyorRegId)");
			}

			if (allModuleRequestsModel.getOfficerRegIdList() != null
					&& !allModuleRequestsModel.getOfficerRegIdList().isEmpty()) {
				motorQuery.append(" and u.officerRegId in (:officerRegId)");
				cattleBuilder.append(" and u.backOfficerRegId in (:officerRegId)");
				motorCountQuery.append(" and u.officerRegId in (:officerRegId)");
				cattleCountQuery.append(" and u.backOfficerRegId in (:officerRegId)");
			}

			if (allModuleRequestsModel.getCreatedByList() != null
					&& !allModuleRequestsModel.getCreatedByList().isEmpty()) {
				motorQuery.append(" and u.createdBy in (:createdBy)");
				cattleBuilder.append(" and u.createdBy in (:createdBy)");
				motorCountQuery.append(" and u.createdBy in (:createdBy)");
				cattleCountQuery.append(" and u.createdBy in (:createdBy)");
			}
			
			if (allModuleRequestsModel.getFromDate() != null) {
				motorQuery.append(" and u.createdDate >= (:fromDate)");
				cattleBuilder.append(" and u.createdDtm >= (:fromDate)");
				motorCountQuery.append(" and u.createdDate >= (:fromDate)");
				cattleCountQuery.append(" and u.createdDtm >= (:fromDate)");
				
				if(allModuleRequestsModel.getEndDate()!=null) {
					motorQuery.append(" and u.createdDate <= (:endDate)");
					cattleBuilder.append(" and u.createdDtm <= (:endDate)");
					motorCountQuery.append(" and u.createdDate <= (:endDate)");
					cattleCountQuery.append(" and u.createdDtm <= (:endDate)");
				}else {
					motorQuery.append(" and u.createdDate <= ").append("'"+new Timestamp(System.currentTimeMillis())+"'");
					cattleBuilder.append(" and u.createdDtm <= ").append("'"+new Timestamp(System.currentTimeMillis())+"'");
					motorCountQuery.append(" and u.createdDate <= ").append("'"+new Timestamp(System.currentTimeMillis())+"'");
					cattleCountQuery.append(" and u.createdDtm <= ").append("'"+new Timestamp(System.currentTimeMillis())+"'");
				}
				
			}
			
			motorQuery.append(" order by u.createdDate desc");
			cattleBuilder.append(" order by u.createdDtm desc");

			TypedQuery<AllModuleRequestResponseModel> moterTypedQuery = entityManager.createQuery(motorQuery.toString(),
					AllModuleRequestResponseModel.class);

			TypedQuery<Long> motorCountTypedQuery = entityManager.createQuery(motorCountQuery.toString(), Long.class);

			TypedQuery<AllModuleRequestResponseModel> cattleTypedQuery = entityManager
					.createQuery(cattleBuilder.toString(), AllModuleRequestResponseModel.class);

			TypedQuery<Long> cattleCountTypedQuery = entityManager.createQuery(cattleCountQuery.toString(), Long.class);

			if (allModuleRequestsModel.getCompanyGenId() != null) {
				moterTypedQuery.setParameter("companyGenId", allModuleRequestsModel.getCompanyGenId());
				cattleTypedQuery.setParameter("companyGenId", allModuleRequestsModel.getCompanyGenId());
				motorCountTypedQuery.setParameter("companyGenId", allModuleRequestsModel.getCompanyGenId());
				cattleCountTypedQuery.setParameter("companyGenId", allModuleRequestsModel.getCompanyGenId());
			}

			if (allModuleRequestsModel.getBranchIdList() != null) {
				moterTypedQuery.setParameter("branchId", allModuleRequestsModel.getBranchIdList());
				cattleTypedQuery.setParameter("branchId", allModuleRequestsModel.getBranchIdList());
				motorCountTypedQuery.setParameter("branchId", allModuleRequestsModel.getBranchIdList());
				cattleCountTypedQuery.setParameter("branchId", allModuleRequestsModel.getBranchIdList());
			}

			if (allModuleRequestsModel.getSurveyorRegIdList() != null) {
				moterTypedQuery.setParameter("surveyorRegId", allModuleRequestsModel.getSurveyorRegIdList());
				cattleTypedQuery.setParameter("surveyorRegId", allModuleRequestsModel.getSurveyorRegIdList());
				motorCountTypedQuery.setParameter("surveyorRegId", allModuleRequestsModel.getSurveyorRegIdList());
				cattleCountTypedQuery.setParameter("surveyorRegId", allModuleRequestsModel.getSurveyorRegIdList());
			}

			if (allModuleRequestsModel.getOfficerRegIdList() != null) {
				moterTypedQuery.setParameter("officerRegId", allModuleRequestsModel.getOfficerRegIdList());
				cattleTypedQuery.setParameter("officerRegId", allModuleRequestsModel.getOfficerRegIdList());
				motorCountTypedQuery.setParameter("officerRegId", allModuleRequestsModel.getOfficerRegIdList());
				cattleCountTypedQuery.setParameter("officerRegId", allModuleRequestsModel.getOfficerRegIdList());
			}

			if (allModuleRequestsModel.getCreatedByList() != null) {
				moterTypedQuery.setParameter("createdBy", allModuleRequestsModel.getCreatedByList());
				cattleTypedQuery.setParameter("createdBy", allModuleRequestsModel.getCreatedByList());
				motorCountTypedQuery.setParameter("createdBy", allModuleRequestsModel.getCreatedByList());
				cattleCountTypedQuery.setParameter("createdBy", allModuleRequestsModel.getCreatedByList());
			}
			
			if (allModuleRequestsModel.getFromDate() != null) {
				moterTypedQuery.setParameter("fromDate", allModuleRequestsModel.getFromDate());
				cattleTypedQuery.setParameter("fromDate", allModuleRequestsModel.getFromDate());
				motorCountTypedQuery.setParameter("fromDate", allModuleRequestsModel.getFromDate());
				cattleCountTypedQuery.setParameter("fromDate", allModuleRequestsModel.getFromDate());
			}
			
			if (allModuleRequestsModel.getEndDate() != null) {
				moterTypedQuery.setParameter("endDate", allModuleRequestsModel.getEndDate());
				cattleTypedQuery.setParameter("endDate", allModuleRequestsModel.getEndDate());
				motorCountTypedQuery.setParameter("endDate", allModuleRequestsModel.getEndDate());
				cattleCountTypedQuery.setParameter("endDate", allModuleRequestsModel.getEndDate());
			}

			dashboardList.addAll(moterTypedQuery.getResultList());
			dashboardList.addAll(cattleTypedQuery.getResultList());
			
			if (dashboardList.isEmpty()) {
				log.info("Request : Not Data Found in db - AllModuleRequests by companyRegGenId :"
						+ allModuleRequestsModel.getCompanyGenId() + "  Method Name" + methodName + " Class : "
						+ this.getClass());

				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No data found");
				return response;
			}

			Long motorCount = motorCountTypedQuery.getSingleResult();
			Long cattleCount = cattleCountTypedQuery.getSingleResult();

			Long totalRecords = motorCount + cattleCount;

			int pageNo = allModuleRequestsModel.getPageNo() != null ? allModuleRequestsModel.getPageNo() : 0;

			int pageSize = allModuleRequestsModel.getPageSize() != null ? allModuleRequestsModel.getPageSize() : 10;
			
			AllModuleResponseModel allModuleResponseModel=new AllModuleResponseModel();
			int offset = pageNo * pageSize;

			dashboardList.sort(Comparator.comparing(AllModuleRequestResponseModel::getCreatedDate).reversed());

			int start = Math.min(offset, dashboardList.size());
			int end = Math.min(start + pageSize, dashboardList.size());

			List<AllModuleRequestResponseModel> pagedList = null;
			
			if(allModuleRequestsModel.getFetchAllRequest()!=null && allModuleRequestsModel.getFetchAllRequest()) {
				pageNo=0;
				 pageSize = Math.min(totalRecords.intValue(), 10_000); // safety cap
				 pagedList=dashboardList;
			}else {
				pagedList = dashboardList.subList(start, end);
			}

			
			
			allModuleResponseModel.setData(pagedList);
			allModuleResponseModel.setPageNo(pageNo);
			allModuleResponseModel.setPageSize(pageSize);
			allModuleResponseModel.setTotalRecords(totalRecords);


			log.info("Request : Data Found successfully in db - AllModuleRequests by companyRegGenId :"
					+ allModuleRequestsModel.getCompanyGenId() + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			response.setData(allModuleResponseModel);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data fetched successfully");

		} catch (Exception e) {
			log.error(
					"An error occurred while Finding AllModuleRequests by companyRegGenId : "
							+ allModuleRequestsModel.getCompanyGenId() + " ,error :" + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());

		}

		return response;
	}

	@Override
	public ResponseModel getInsurenceCompanyIssuedCode(String companyGenId, String companyAbb) {

	    try {
	        Optional<UserInsurenceCompanyDetail> detail =
	                userInsurenceCompanyDetailRepo
	                        .findByCompanyGenIdAndCompanyAbb(
	                                companyGenId,
	                                companyAbb
	                        );

	        if (detail.isPresent()) {

	            UserInsurenceCompanyDetail entity = detail.get();

	            UserInsurenceCompanyDetail model =
	                    new UserInsurenceCompanyDetail();

	            model.setUserInsurenceCompanyDetailGenId(
	                    entity.getUserInsurenceCompanyDetailGenId()
	            );
	            model.setCompanyGenId(entity.getCompanyGenId());
	            model.setCompanyAbb(entity.getCompanyAbb());
	            model.setCompanyName(entity.getCompanyName());
	            model.setUserCompanyCode(entity.getUserCompanyCode());

	            ResponseModel response = new ResponseModel();

	            response.setHttpStatus("SUCCESS");
	            response.setMessage("Insurance company issued code fetched successfully");
	            response.setData(model);

	            return response;
	        }

	        ResponseModel response = new ResponseModel();

	        response.setHttpStatus("FAILED");
	        response.setMessage(
	                "No insurance company code found for companyGenId: "
	                        + companyGenId
	                        + " and companyAbb: "
	                        + companyAbb
	        );
	        response.setData(null);

	        return response;

	    } catch (Exception e) {

	        log.error(
	                "Error while fetching insurance company issued code",
	                e
	        );

	        ResponseModel response = new ResponseModel();

	        response.setHttpStatus("FAILED");
	        response.setMessage("Error while fetching insurance company issued code");
	        response.setData(null);

	        return response;
	    }
	}

//	@Override
//	public ResponseModel generateNextInvoiceNo(String regCode, String companyGenId) {
//		String methodName = "generateNextInvoiceNo";
//		ResponseModel response = new ResponseModel();
//		String invoiceNo = "";
//		String formattedCounter = "";
//		Map<String,String> map=new HashMap<>();
//		try {
//			log.info("Request : generate next invoiceNo  for : companyGenId " + companyGenId + "  Method Name"
//					+ methodName + " Class : " + this.getClass());
//
//			if (regCode == null || regCode.trim().equals("") || companyGenId == null
//					|| companyGenId.trim().equals("")) {
//				log.info("Response : Invalid paramater for : companyGenId " + companyGenId + "  Method Name"
//						+ methodName + " Class : " + this.getClass());
//				response.setHttpStatus(HttpStatus.BAD_REQUEST);
//				response.setMessage("Invalid paramater regCode : " + regCode + " and companyGenId : " + companyGenId);
//				return response;
//			}
//
//			Registered registered = registeredRepo.findByRegCodeAndCompanyRegGenId(regCode, companyGenId);
//			if (registered == null) {
//				response.setHttpStatus(HttpStatus.NO_CONTENT);
//				response.setMessage(
//						"No registation found by regCode : " + regCode + " and companyGenId : " + companyGenId);
//				return response;
//			}
//			// financial year
//			Calendar calendar = Calendar.getInstance();
//			int currentYear = calendar.get(Calendar.YEAR) % 100;
//			int nextYearShort = (currentYear + 1) % 100;
//			String financialYear = String.format("%02d", currentYear) + "-" + String.format("%02d", nextYearShort);
//            
//			InvoiceNoCounter invoiceNoCounter = invoiceNoCounterRepo.findByRegCodeAndCompanyGenId(regCode,companyGenId);
//			if (invoiceNoCounter == null) {
//				formattedCounter = String.format("%05d",1);
//				
//			} else {
//				String dateStr = currentYear + "-03-31 23:59:59";
//				Timestamp march31EndTimestamp = Timestamp.valueOf(dateStr);
//				Timestamp updatedDtm = invoiceNoCounter.getUpdatedDtm();
//				Timestamp currentTimestamp = new Timestamp(System.currentTimeMillis());
//
//				if (!updatedDtm.after(march31EndTimestamp) && currentTimestamp.after(march31EndTimestamp)) {
//					invoiceNoCounter.setCounter(0L);
//				}
//				formattedCounter = String.format("%05d",invoiceNoCounter.getCounter()+1);
//			}
//			
//			// abbrevation/financial year/counter
//			invoiceNo = registered.getRegAbbreviation() + "/" + financialYear + "/" + formattedCounter;
//			map.put("invoiceNo", invoiceNo);
//			
//			response.setData(map);
//			response.setHttpStatus(HttpStatus.OK);
//			response.setMessage("invoiceNo  generated successfully regCode :" +regCode + " and companyGenId : " + companyGenId);
//			log.info("invoiceNo  generated successfully , invoiceNo :  "+invoiceNo + "  Method Name" + methodName + " Class : "
//					+ this.getClass()); 
//
//		} catch (Exception e) {
//			log.error("error on -- generate next invoiceNo  for : companyGenId : "+ companyGenId +"Method Name" + methodName + " Class : "
//					+ this.getClass());
//			e.printStackTrace();
//		}
//		return response;
//	}

	
	@Override
	public ResponseModel getUsersByMultipleCompanyGenIds(
	        List<String> companyGenIds,
	        String professionalType) {

	    String methodName = "getUsersByMultipleCompanyGenIds";
	    ResponseModel response = new ResponseModel();

	    try {
	        log.info("Fetching users for multiple companies: " + methodName);

	        // Validate parameters
	        if (companyGenIds == null || companyGenIds.isEmpty()
	                || professionalType == null
	                || professionalType.trim().isEmpty()) {

	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
	            response.setMessage("Invalid Parameter");
	            return response;
	        }

	        // Remove null, empty and duplicate IDs
	        List<String> validCompanyIds = companyGenIds.stream()
	                .filter(id -> id != null && !id.trim().isEmpty())
	                .map(String::trim)
	                .distinct()
	                .collect(Collectors.toList());

	        if (validCompanyIds.isEmpty()) {
	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
	            response.setMessage("Invalid Company IDs");
	            return response;
	        }

	        // Create dynamic placeholders
	        String placeholders = IntStream.range(0, validCompanyIds.size())
	                .mapToObj(i -> ":companyId" + i)
	                .collect(Collectors.joining(","));

	        String sql =
	                "SELECT DISTINCT r.reg_id, r.full_name, r.email_id, " +
	                "r.professional_type, r.phone_no, c.full_name AS company_name, r.locked " +
	                "FROM insuredb.registered r " +
	                "LEFT JOIN insuredb.user_branch ub ON r.reg_id = ub.reg_id " +
	                "LEFT JOIN insuredb.company_registered c " +
	                "ON r.company_reg_gen_id = c.company_gen_id " +
	                "WHERE ub.company_reg_gen_id IN (" + placeholders + ") " +
	                "AND LOWER(r.professional_type) = LOWER(:professionalType)";

	        Query query = entityManager.createNativeQuery(sql);

	        // Set company IDs
	        for (int i = 0; i < validCompanyIds.size(); i++) {
	            query.setParameter("companyId" + i, validCompanyIds.get(i));
	        }

	        query.setParameter("professionalType", professionalType.trim());

	        List<Object[]> results = query.getResultList();

	        List<Object> userList = new ArrayList<>();

	        for (Object[] row : results) {

	            Map<String, Object> userDetails = new HashMap<>();

	            userDetails.put("regId", row[0]);
	            userDetails.put("fullName", row[1]);
	            userDetails.put("emailId", row[2]);
	            userDetails.put("professionalType", row[3]);
	            userDetails.put("phoneNo", row[4]);
	            userDetails.put("companyName", row[5]);
	            userDetails.put("locked", row[6]);

	            userList.add(userDetails);
	        }

	        if (userList.isEmpty()) {
	            response.setHttpStatus(HttpStatus.NO_CONTENT);
	            response.setMessage("No data found");
	            return response;
	        }

	        response.setData(userList);
	        response.setHttpStatus(HttpStatus.OK);
	        response.setMessage("Data Found");

	    } catch (Exception e) {
	        log.error("Error fetching users by multiple company IDs: "
	                + e.getMessage(), e);

	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error: " + e.getLocalizedMessage());
	    }

	    return response;
	}
}

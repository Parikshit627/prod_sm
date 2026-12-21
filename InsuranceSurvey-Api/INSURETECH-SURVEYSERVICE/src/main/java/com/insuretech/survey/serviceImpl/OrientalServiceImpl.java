package com.insuretech.survey.serviceImpl;

import java.math.BigDecimal;
import java.sql.Date;
import java.sql.Time;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.Period;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import org.jsoup.Jsoup;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.insuretech.survey.constant.CommonConstants;
import com.insuretech.survey.constant.DocumentTypes;
import com.insuretech.survey.entity.CalculationPartAssessmentPro;
import com.insuretech.survey.entity.ClaimProcessingOffice;
import com.insuretech.survey.entity.ConclusionAssessmentPro;
import com.insuretech.survey.entity.DriverParticularsDetails;
import com.insuretech.survey.entity.FinalConclusion;
import com.insuretech.survey.entity.FinalDocumentSubmission;
import com.insuretech.survey.entity.InsuranceCompanyLogin;
import com.insuretech.survey.entity.InsurerDetails;
import com.insuretech.survey.entity.Invoice;
import com.insuretech.survey.entity.Item;
import com.insuretech.survey.entity.LossDetails;
import com.insuretech.survey.entity.OrientalClaimDetails;
import com.insuretech.survey.entity.OrientalCoverDetails;
import com.insuretech.survey.entity.OrientalDocumentDetails;
import com.insuretech.survey.entity.OrientalPolicyDetails;
import com.insuretech.survey.entity.PolicyDetails;
import com.insuretech.survey.entity.Registered;
import com.insuretech.survey.entity.RtoMaster;
import com.insuretech.survey.entity.UnderwritingOffice;
import com.insuretech.survey.entity.UserSurveyorBasicDetails;
import com.insuretech.survey.entity.VehicleDetails;
import com.insuretech.survey.helper.FileSystem;
import com.insuretech.survey.helper.HttpCallHelper;
import com.insuretech.survey.model.ConclusionModel;
import com.insuretech.survey.model.FileSystemResponseModel;
import com.insuretech.survey.model.HttpCallHelperModel;
import com.insuretech.survey.model.OridentalSurveyorChargesRequest;
import com.insuretech.survey.model.OrientalClaimAssessmentExcessRequest;
import com.insuretech.survey.model.OrientalCoverRequest;
import com.insuretech.survey.model.OrientalDocumentRequest;
import com.insuretech.survey.model.OrientalFinalSubmissionModel;
import com.insuretech.survey.model.OrientalInvoiceRequest;
import com.insuretech.survey.model.OrientalLineItemRequest;
import com.insuretech.survey.model.OrientalResponseModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.model.SaveUserSurveyorBasicDetailsModel;
import com.insuretech.survey.repo.OrientalDocumentDetailsRepo;
import com.insuretech.survey.service.OrientalService;
import com.insuretech.survey.service.SaveSurveyWizadService;
import com.insuretech.survey.service.UserSurveyorService;
import com.insuretech.survey.utils.Encryption;
import com.insuretech.survey.utils.GenerateAccessToken;

import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;
import lombok.Data;

@Service
public class OrientalServiceImpl extends AbstractMasterRepository implements OrientalService {

	Logger log = LoggerFactory.getLogger(OrientalServiceImpl.class);

	@Autowired
	GenerateAccessToken generateAccessToken;

	@Value("${Oriental_Claim_View_URL}")
	private String orientalClaimViewUrl;

	@Value("${Oriental_policy_details_View_URL}")
	private String orientalPolicyDetailsViewUrl;

	@Value("${Oriental_final_save_URL}")
	private String OrientalFinalSaveUrl;

	@Autowired
	HttpCallHelper httpCallHelper;

	@Autowired
	UserSurveyorService userSurveyorService;

	@Autowired
	SaveSurveyWizadService saveSurveyWizadService;

	@Autowired
	private ObjectMapper objectMapper;

	@Value("${Oriental_Doc_Upload_URL}")
	private String docUploadUrl;

	@Value("${Oriental_Doc_Insert_URL}")
	private String docInsertUrl;

	@Autowired
	OrientalDocumentDetailsRepo docRepo;

	@Autowired
	FileSystem fileSystem;

	@Override
	public ResponseModel encryptRequest(String plainText, String encryptedJson, String company) {
		String methodName = "saveCattelIntimationDetails";
		ResponseModel response = new ResponseModel();
		String encryptedString = null;
		String deCryptedString = null;
		Map<String, Object> map = new HashMap<>();
		try {
			log.info("Request : encryptRequest by company :  " + company + "  Method Name" + methodName + " Class : "
					+ this.getClass());

			if (company.equalsIgnoreCase(CommonConstants.ORIENTAL_KEY_TYPE)) {
				encryptedString = Encryption.encryptPayload(plainText, company);
				deCryptedString = Encryption.deCryptPayload(encryptedJson, company);
				ObjectMapper mapper = new ObjectMapper();
				JsonNode payload = mapper.readTree(deCryptedString);

				map.put("deCryptedString", payload);
				map.put("encryptedString", encryptedString);
			} else {
				log.info("Respond : Invalid company :  " + company + "  Method Name" + methodName + " Class : "
						+ this.getClass());
				response.setHttpStatus(HttpStatus.BAD_REQUEST);
				response.setMessage("Invalid company");
				return response;
			}

			log.info("Respond : Request encrypted successfully by company :  " + company + "  Method Name" + methodName
					+ " Class : " + this.getClass());

			response.setData(map);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Request encrypted successfully");

		} catch (Exception e) {
			log.error("Respond : exception occur while encrypting  , error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}

	@Override
	public ResponseModel viewClaim(String claimNo, String accessBy, String companyGenId) {
		String methodName = "saveCattelIntimationDetails";
		ResponseModel response = new ResponseModel();
		String encryptedString = null;
		Map<String, Object> map = new HashMap<>();
		try {
			log.info("Request : fetch claim from oriendal by claimNo :  " + claimNo + ", accessBy : " + accessBy
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			Map<String, Object> request = new HashMap<>();
			request.put("claimNo", claimNo.trim());

			ObjectMapper mapper = new ObjectMapper();
			String jsonString = mapper.writeValueAsString(request);

			encryptedString = Encryption.encryptPayload(jsonString, CommonConstants.ORIENTAL_KEY_TYPE);

			String token = generateAccessToken.getToken(CommonConstants.ORIENTAL_INCURENCE_COMPANY, accessBy,
					companyGenId);

			if (token != null && !token.isBlank()) {

				Map<String, String> headers = new HashMap<>();
				headers.put("Authorization", "Bearer " + token);
				headers.put("X-SOURCE", CommonConstants.X_SOURCE);

				Map<String, String> encryptedRequest = Map.of("payload", encryptedString);

				HttpCallHelperModel<Map> httpCallHelperModel = new HttpCallHelperModel<>();
				httpCallHelperModel.setAccessBy(accessBy);
				httpCallHelperModel.setCallKey(claimNo);
				httpCallHelperModel.setDesc(CommonConstants.ORIENTAL_INCURENCE_COMPANY + " : viewClaim details ");
				httpCallHelperModel.setCompanyGenId(companyGenId);

				ResponseEntity<Map> orientalResponse = httpCallHelper.post(orientalClaimViewUrl, encryptedRequest,
						headers, Map.class, httpCallHelperModel);

				if (orientalResponse != null && orientalResponse.getBody() != null) {

					if (orientalResponse.getStatusCode() == HttpStatus.OK) {
//						Map<String, Object> claimViewDetails = orientalResponse.getBody();

						log.info("Respond : claim details fetched from oriendal successfully by claimNo :  " + claimNo
								+ ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : "
								+ this.getClass());

						response.setData(orientalResponse.getBody());
						response.setHttpStatus(HttpStatus.OK);
						response.setMessage("claim details fetched from oriendal successfully");
					} else {
						log.error("Respond : received error in response from oriental ,response  : "
								+ orientalResponse.getBody() + " -- claimNo :  " + claimNo + ", accessBy : " + accessBy
								+ "  Method Name" + methodName + " Class : " + this.getClass());

						response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
						response.setMessage("received Null response from oriental");
					}

				} else {
					log.error(
							"Respond : received Null response from oriental -- claimNo :  " + claimNo + ", accessBy : "
									+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

					response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
					response.setMessage("received Null response from oriental");

					return response;
				}

			} else {

				log.error("Respond : Issue in generating access token --  claimNo :  " + claimNo + ", accessBy : "
						+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

				response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
				response.setMessage("Issue in generating access token");

				return response;
			}

		} catch (Exception e) {
			log.error("Respond : exception occur while fetching claim from oriendal  , error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());

			e.printStackTrace();
		}
		return response;
	}
	//abhi start

@Override
public ResponseModel fetchCattleClaimDetails(
        String claimNo, String accessBy, String companyGenId) {

    ResponseModel response = new ResponseModel();

    try {
        // 1. Fetch claim details
        ResponseModel claimResponse =
                viewClaim(claimNo, accessBy, companyGenId);

        if (claimResponse == null
                || !HttpStatus.OK.equals(claimResponse.getHttpStatus())) {
            return claimResponse;
        }

        Map<String, Object> claimResponseData =
                (Map<String, Object>) claimResponse.getData();

        if (claimResponseData == null) {
            response.setHttpStatus(HttpStatus.NO_CONTENT);
            response.setMessage("Claim details not found.");
            return response;
        }

        Map<String, Object> claimFetchDetail =
                (Map<String, Object>) claimResponseData.get("claimFetchDetail");

        if (claimFetchDetail == null) {
            response.setHttpStatus(HttpStatus.NO_CONTENT);
            response.setMessage("Oriental claim details are empty.");
            return response;
        }

        // 2. Get policy number
        Object policyNumberValue = claimFetchDetail.get("policyNumber");

        String policyNumber = policyNumberValue == null
                ? ""
                : policyNumberValue.toString().trim();

        if (policyNumber.isEmpty()) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage(
                    "Policy number not found in Oriental claim details.");
            return response;
        }

        // 3. Prepare policy request (same format as existing Motor flow)
        Map<String, Object> policyRequest = new HashMap<>();
        policyRequest.put("poilcyNumber", policyNumber);
        policyRequest.put("proposalNumber", "");

        String jsonString =
                objectMapper.writeValueAsString(policyRequest);

        String encryptedString = Encryption.encryptPayload(
                jsonString,
                CommonConstants.ORIENTAL_KEY_TYPE
        );

        // 4. Generate token
        String token = generateAccessToken.getToken(
                CommonConstants.ORIENTAL_INCURENCE_COMPANY,
                accessBy,
                companyGenId
        );

        if (token == null || token.isBlank()) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Unable to generate Oriental access token.");
            return response;
        }

        Map<String, String> headers =
                Map.of("Authorization", "Bearer " + token);

        Map<String, String> encryptedRequest =
                Map.of("payload", encryptedString);

        // 5. Prepare helper model (same as existing Motor flow)
        HttpCallHelperModel<Map> helperModel =
                new HttpCallHelperModel<>();

        helperModel.setAccessBy(accessBy);
        helperModel.setCallKey(claimNo);
        helperModel.setDesc(
                CommonConstants.ORIENTAL_INCURENCE_COMPANY
                + " : Cattle claim policy details"
        );
        helperModel.setCompanyGenId(companyGenId);

        // 6. Fetch policy details
        ResponseEntity<Map> policyResponse = httpCallHelper.post(
                orientalPolicyDetailsViewUrl,
                encryptedRequest,
                headers,
                Map.class,
                helperModel
        );

        if (policyResponse == null || policyResponse.getBody() == null) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage(
                    "Empty response received from Oriental policy API.");
            return response;
        }

        Map<String, Object> policyResponseBody =
                policyResponse.getBody();

        Object apiStatus = policyResponseBody.get("status");

        if (policyResponse.getStatusCode() != HttpStatus.OK
                || apiStatus == null
                || !"SUCCESS".equalsIgnoreCase(apiStatus.toString())) {

            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Unable to fetch Oriental policy details.");
            response.setData(policyResponseBody);
            return response;
        }

        // 7. Return both responses without changing Motor flow
        Map<String, Object> result = new HashMap<>();
        result.put("claimFetchDetail", claimFetchDetail);
        result.put("policyFetchDetail", policyResponseBody);

        response.setData(result);
        response.setHttpStatus(HttpStatus.OK);
        response.setMessage(
                "Oriental Cattle claim and policy details fetched successfully.");

    } catch (Exception e) {
        log.error(
                "Error fetching Oriental Cattle claim details: {}",
                e.getMessage(),
                e
        );

        response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
        response.setMessage(
                "Error fetching Cattle claim details: "
                + e.getLocalizedMessage()
        );
    }

    return response;
}


	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel createClaimRequest(String claimNo, String accessBy, String companyGenId) {
		String methodName = "createClaimRequest";
		ResponseModel response = new ResponseModel();
		String encryptedString = null;
		String policyNumber = "";
		String proposalNumber = "";
		ObjectMapper mapper = new ObjectMapper();
//		Map<String, Object> map = new HashMap<>();
		OrientalClaimDetails savedOrientalClaimDetails = null;
		OrientalPolicyDetails savedOrientalPolicyDetails = null;
		OrientalResponseModel orientalResponseModel = null;
		try {
			log.info("Request : create oriendal - claim by claimNo :  " + claimNo + ", accessBy : " + accessBy
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			// claim details
			ResponseModel cliamResponse = viewClaim(claimNo, accessBy, companyGenId);
			if (cliamResponse.getHttpStatus().equals(HttpStatus.OK)) {

				Map<String, Object> data = (Map<String, Object>) cliamResponse.getData();
				Map<String, Object> claimFetchDetail = (Map<String, Object>) data.get("claimFetchDetail");

				OrientalClaimDetails orientalClaimDetailsReponse = mapper.convertValue(claimFetchDetail,
						OrientalClaimDetails.class);

				OrientalClaimDetails orientalClaimDetails = orientalClaimDetailsRepo
						.findByClaimNumber(orientalClaimDetailsReponse.getClaimNumber());
				if (orientalClaimDetails != null) {
					BeanUtils.copyProperties(orientalClaimDetailsReponse, orientalClaimDetails,
							"orientalClaimDetailsGenId", "createdDtm", "updatedDtm", "createdBy", "updatedBy");
					orientalClaimDetails.setUpdatedBy(accessBy);
					orientalClaimDetails.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
				} else {
					orientalClaimDetails = orientalClaimDetailsReponse;
					orientalClaimDetails.setCreatedBy(accessBy);
				}
				policyNumber = orientalClaimDetails.getPolicyNumber();
				savedOrientalClaimDetails = orientalClaimDetailsRepo.save(orientalClaimDetails);

			} else {
				return cliamResponse;
			}

			// policy details
			Map<String, Object> request = new HashMap<>();
			request.put("poilcyNumber", policyNumber.trim());
			request.put("proposalNumber", proposalNumber);

			String jsonString = mapper.writeValueAsString(request);

			encryptedString = Encryption.encryptPayload(jsonString, CommonConstants.ORIENTAL_KEY_TYPE);
			String token = generateAccessToken.getToken(CommonConstants.ORIENTAL_INCURENCE_COMPANY, accessBy,
					companyGenId);

			if (token != null && !token.isBlank()) {
				Map<String, String> headers = Map.of("Authorization", "Bearer " + token);
				Map<String, String> encryptedRequest = Map.of("payload", encryptedString);

				log.info("Request : fetch policy details from oriendal by policyNumber :  " + policyNumber
						+ ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

				HttpCallHelperModel<Map> httpCallHelperModel = new HttpCallHelperModel<>();
				httpCallHelperModel.setAccessBy(accessBy);
				httpCallHelperModel.setCallKey(claimNo);
				httpCallHelperModel
						.setDesc(CommonConstants.ORIENTAL_INCURENCE_COMPANY + " : createClaimRequest policy details ");
				httpCallHelperModel.setCompanyGenId(companyGenId);

				ResponseEntity<Map> orientalResponse = httpCallHelper.post(orientalPolicyDetailsViewUrl,
						encryptedRequest, headers, Map.class, httpCallHelperModel);

				if (orientalResponse != null && orientalResponse.getBody() != null) {
					if (orientalResponse.getStatusCode() == HttpStatus.OK
							&& orientalResponse.getBody().get("status").toString().equalsIgnoreCase("SUCCESS")) {

						log.info("Respond : policy details fetched from oriendal successfully by policyNumber :  "
								+ policyNumber + ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : "
								+ this.getClass());

//						Map<String, Object> policyFetchDetail = (Map<String, Object>) orientalResponse.getBody().get("fetchDetailsLists");
//					    Map<String, Object> policyFetchDetail = (Map<String, Object>) data.get("fetchDetailsLists");

						orientalResponseModel = mapper.convertValue(orientalResponse.getBody(),
								OrientalResponseModel.class);

						if (savedOrientalClaimDetails != null) {
							orientalResponseModel.setClaimDetails(savedOrientalClaimDetails);
						}

						if (orientalResponseModel.getFetchDetailsLists() != null
								&& !orientalResponseModel.getFetchDetailsLists().isEmpty()
								&& orientalResponseModel.getFetchDetailsLists().get(0) != null) {

							OrientalPolicyDetails orientalPolicyDetails = orientalPolicyDetailsRepo
									.findByNumber(policyNumber);

							if (orientalPolicyDetails == null) {
								orientalPolicyDetails = new OrientalPolicyDetails();
								orientalPolicyDetails.setLogCreatedBy(accessBy);
							} else {
								orientalPolicyDetails.setLogUpdatedBy(accessBy);
								orientalPolicyDetails.setLogUpdatedDtm(new Timestamp(System.currentTimeMillis()));
							}

							BeanUtils.copyProperties(orientalResponseModel.getFetchDetailsLists().get(0),
									orientalPolicyDetails, "orientalPolicyDetailsGenId", "logUpdatedDtm",
									"logCreatedBy", "logUpdatedBy");

							savedOrientalPolicyDetails = orientalPolicyDetailsRepo.save(orientalPolicyDetails);

							orientalResponseModel.getFetchDetailsLists().set(0, savedOrientalPolicyDetails);

							log.info("Respond : saved oriental policy details successfully by policyNumber :  "
									+ policyNumber + ", accessBy : " + accessBy + "  Method Name" + methodName
									+ " Class : " + this.getClass());

							if (orientalResponseModel.getCoverDetails() != null
									&& !orientalResponseModel.getCoverDetails().isEmpty()) {

								List<OrientalCoverDetails> orientalCoverDetailsModelList = orientalResponseModel
										.getCoverDetails();
								List<OrientalCoverDetails> orientalCoverDetailsList = orientalCoverDetailsRepo
										.findByOrientalPolicyDetailsGenIdOrderByOrientalCoverDetailsGenIdAsc(
												savedOrientalPolicyDetails.getOrientalPolicyDetailsGenId());

								int i = 0;
								for (; i < orientalCoverDetailsList.size(); i++) {
									if (orientalCoverDetailsModelList == null || orientalCoverDetailsModelList.isEmpty()
											|| orientalCoverDetailsModelList.size() <= i) {
										break;
									}
									OrientalCoverDetails orientalCoverDetails = orientalCoverDetailsList.get(i);
									OrientalCoverDetails orientalCoverDetailsModel = orientalCoverDetailsModelList
											.get(i);

									orientalCoverDetails.setOrientalPolicyDetailsGenId(
											savedOrientalPolicyDetails.getOrientalPolicyDetailsGenId());
									orientalCoverDetails.setPurchaseCode(orientalCoverDetailsModel.getPurchaseCode());
									orientalCoverDetails.setPurchaseDesc(orientalCoverDetailsModel.getPurchaseDesc());
									orientalCoverDetails
											.setPurchasePremiumLC1(orientalCoverDetailsModel.getPurchasePremiumLC1());
									orientalCoverDetails.setPurchaseRate(orientalCoverDetailsModel.getPurchaseRate());
									orientalCoverDetails.setPurchaseSiFc(orientalCoverDetailsModel.getPurchaseSiFc());
									orientalCoverDetails.setUpdatedBy(accessBy);
									orientalCoverDetails.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));

									orientalCoverDetailsList.set(i, orientalCoverDetails);
								}
								for (; i < orientalCoverDetailsModelList.size(); i++) {

									OrientalCoverDetails orientalCoverDetails = new OrientalCoverDetails();
									OrientalCoverDetails orientalCoverDetailsModel = orientalCoverDetailsModelList
											.get(i);

									orientalCoverDetails.setOrientalPolicyDetailsGenId(
											savedOrientalPolicyDetails.getOrientalPolicyDetailsGenId());
									orientalCoverDetails.setPurchaseCode(orientalCoverDetailsModel.getPurchaseCode());
									orientalCoverDetails.setPurchaseDesc(orientalCoverDetailsModel.getPurchaseDesc());
									orientalCoverDetails
											.setPurchasePremiumLC1(orientalCoverDetailsModel.getPurchasePremiumLC1());
									orientalCoverDetails.setPurchaseRate(orientalCoverDetailsModel.getPurchaseRate());
									orientalCoverDetails.setPurchaseSiFc(orientalCoverDetailsModel.getPurchaseSiFc());
									orientalCoverDetails.setCreatedBy(accessBy);

									orientalCoverDetailsList.add(orientalCoverDetails);
								}

								List<OrientalCoverDetails> savedOrientalCoverDetailsList = orientalCoverDetailsRepo
										.saveAll(orientalCoverDetailsList);
								orientalResponseModel.setCoverDetails(savedOrientalCoverDetailsList);

								log.info("Respond : saved oriental cover details successfully by policyNumber :  "
										+ policyNumber + ", OrientalPolicyDetailsGenId : "
										+ savedOrientalPolicyDetails.getOrientalPolicyDetailsGenId() + ", accessBy : "
										+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());
							}
						}

					} else {
						log.error("Respond : received error in response from oriental ,response  : "
								+ orientalResponse.getBody() + " -- policyNumber :  " + policyNumber + ", accessBy : "
								+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

						response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
						response.setMessage("received Null response from oriental");
					}

				} else {
					log.error("Respond : received Null response from oriental -- policyNumber :  " + policyNumber
							+ ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : "
							+ this.getClass());

					response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
					response.setMessage("received Null response from oriental");

					return response;
				}

			} else {

				log.error("Respond : Issue in generating access token --  policyNumber :  " + policyNumber
						+ ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

				response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
				response.setMessage("Issue in generating access token");

				return response;
			}

			// creating case
			SaveUserSurveyorBasicDetailsModel saveUserSurveyorBasicDetailsModel = mapCaseData(savedOrientalClaimDetails,
					savedOrientalPolicyDetails);

			saveUserSurveyorBasicDetailsModel.setCreatedBy(accessBy);
			saveUserSurveyorBasicDetailsModel.setCompanyGenId(companyGenId);
			ResponseModel savedBasicDetails = userSurveyorService.saveBasicDetails(saveUserSurveyorBasicDetailsModel);

			if (savedBasicDetails != null && savedBasicDetails.getHttpStatus() != null
					&& savedBasicDetails.getHttpStatus().equals(HttpStatus.OK)) {
				log.info("Respond : saved user basic details successfully by policyNumber :  " + policyNumber
						+ ", OrientalPolicyDetailsGenId : " + savedOrientalPolicyDetails.getOrientalPolicyDetailsGenId()
						+ ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

				UserSurveyorBasicDetails savedUserSurveyorBasicDetails = (UserSurveyorBasicDetails) savedBasicDetails
						.getData();
				orientalResponseModel.setReferenceNo(savedUserSurveyorBasicDetails.getReferenceNo());

				// save survey wizard details
				saveSurveyWizardDetails(savedOrientalClaimDetails, savedOrientalPolicyDetails, companyGenId,
						savedUserSurveyorBasicDetails.getInsuranceClaimId());

				response.setData(orientalResponseModel);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("new oriendal case created successfully");
			} else {
				throw new RuntimeException("Issue in creating case");
			}

		} catch (Exception e) {
			log.error("Respond : exception occur while creating oriendal claim   , error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());

			e.printStackTrace();
		}
		return response;
	}

	public SaveUserSurveyorBasicDetailsModel mapCaseData(OrientalClaimDetails savedOrientalClaimDetails,
			OrientalPolicyDetails savedOrientalPolicyDetails) {
		SaveUserSurveyorBasicDetailsModel saveUserSurveyorBasicDetailsModel = new SaveUserSurveyorBasicDetailsModel();

		saveUserSurveyorBasicDetailsModel
				.setDateOfIntimation(splitDateTime(savedOrientalClaimDetails.getDateOfIntimation()).getDate());
		saveUserSurveyorBasicDetailsModel
				.setDateOfloss(splitDateTime(savedOrientalClaimDetails.getDateOfLoss()).getDate());
		DateTimeFormatter outputFormatter =
		        DateTimeFormatter.ofPattern("hh:mm:ss a");

		LocalTime localTime = splitDateTime(savedOrientalClaimDetails.getDateOfLoss())
		        .getTime()
		        .toLocalTime();

		String formattedTime = localTime.format(outputFormatter);

		saveUserSurveyorBasicDetailsModel.setTimeOfloss(formattedTime);
		saveUserSurveyorBasicDetailsModel.setDepartment(CommonConstants.DEPARTMENT_TYPE_MOTOR);

		saveUserSurveyorBasicDetailsModel.setInsuredName(savedOrientalPolicyDetails.getPolicyHolderAssrName());
		saveUserSurveyorBasicDetailsModel.setInsuredAddress(savedOrientalPolicyDetails.getPolicyHolderAddrLine1()
				+ savedOrientalPolicyDetails.getPolicyHolderAddrLine2()
				+ savedOrientalPolicyDetails.getPolicyHolderAddrLine3());

		String mobileStr = savedOrientalPolicyDetails.getPolicyHolderTelNumber();
		if (mobileStr != null && !mobileStr.trim().isEmpty()) {
			saveUserSurveyorBasicDetailsModel.setInsuredMobile(Long.parseLong(mobileStr));
		}

		saveUserSurveyorBasicDetailsModel.setInsuredEmail(savedOrientalPolicyDetails.getPolicyHolderEmailId());

		saveUserSurveyorBasicDetailsModel.setAsset(savedOrientalClaimDetails.getVehicleRegistrationNumber());
		saveUserSurveyorBasicDetailsModel.setPolicyNo(savedOrientalClaimDetails.getPolicyNumber());
		saveUserSurveyorBasicDetailsModel
				.setPolicyStartDate(splitDateTime(savedOrientalClaimDetails.getPolicyStartDate()).getDate());
		saveUserSurveyorBasicDetailsModel
				.setPolicyEndDate(splitDateTime(savedOrientalClaimDetails.getPolicyEndDate()).getDate());
		saveUserSurveyorBasicDetailsModel.setClaimNo(savedOrientalClaimDetails.getClaimNumber());

		InsurerDetails insurerDetails = insurerDetailsRepo.findByAbbreviation(CommonConstants.ORIENTAL_ABBREVIATION);

		if (insurerDetails != null) {
			saveUserSurveyorBasicDetailsModel.setInsurerAbbreviation(insurerDetails.getAbbreviation());
			saveUserSurveyorBasicDetailsModel.setInsurerName(insurerDetails.getInsurer());
		}

		ClaimProcessingOffice claimProcessingOffice = claimProcessingOfficeRepo
				.findByClaimProcessingOfficeCode(savedOrientalClaimDetails.getClaimNumber().substring(0, 6));
		if (claimProcessingOffice != null) {
			saveUserSurveyorBasicDetailsModel
					.setDeputingOfficeCode(claimProcessingOffice.getClaimProcessingOfficeCode());
			saveUserSurveyorBasicDetailsModel
					.setDeputingOfficeName(claimProcessingOffice.getClaimProcessingOfficeName());
			saveUserSurveyorBasicDetailsModel.setDeputingOfficeAddress(
					claimProcessingOffice.getLocation() + " " + claimProcessingOffice.getLandMark());
		}

		UnderwritingOffice underwritingOffice = underWritingOfficeRepo
				.findByUnderwritingOfficeCode(savedOrientalClaimDetails.getPolicyNumber().substring(0, 6));

		if (underwritingOffice != null) {
			saveUserSurveyorBasicDetailsModel.setUnderwritingOfficeCode(underwritingOffice.getUnderwritingOfficeCode());
			saveUserSurveyorBasicDetailsModel.setUnderwritingOfficeName(underwritingOffice.getUnderwritingOfficeName());
			saveUserSurveyorBasicDetailsModel.setUnderwritingOfficeAddress(
					underwritingOffice.getLandMark() + " " + underwritingOffice.getLocation());
		}

		saveUserSurveyorBasicDetailsModel.setSurveyType("final");
		saveUserSurveyorBasicDetailsModel.setSelfSurvey(false);

		// workshop details
		saveUserSurveyorBasicDetailsModel.setSurveyLocationName(savedOrientalClaimDetails.getNameOfTheWorkshop()); // doubt

		return saveUserSurveyorBasicDetailsModel;
	}

	public Timestamp DateTimestampFormatter(String date) {

		if (date == null || date.isBlank()) {
			return null;
		}

		try {
			DateTimeFormatter formatter = DateTimeFormatter.ofPattern("M/d/yyyy hh:mm:ss a");
			LocalDateTime localDateTime = LocalDateTime.parse(date, formatter);
			Timestamp timestamp = Timestamp.valueOf(localDateTime);
			return timestamp;
		} catch (Exception e) {
			return null;
		}

	}
//	
//	public Date DateFormatter(String dateStr) {
//	    if (dateStr == null || dateStr.isBlank()) {
//	        return null;
//	    }
//
//	    try {
//	    	  SimpleDateFormat sdf = new SimpleDateFormat("M/d/yyyy hh:mm:ss a");
//	          Date date= (Date) sdf.parse(dateStr);
//              return date;
//	    } catch (Exception e) {
//	        return null;
//	    }
//	}

	@Data
	@AllArgsConstructor
	public class DateTimeSplit {
		private java.sql.Date date;
		private java.sql.Time time;
	}
	


	public DateTimeSplit splitDateTime(String dateStr) {

	    if (dateStr == null || dateStr.isBlank()) {
	        return null;
	    }

	    for (DateTimeFormatter formatter : CommonConstants.FORMATTERS) {
	        try {

	            LocalDateTime ldt = LocalDateTime.parse(dateStr.trim(), formatter);

	            return new DateTimeSplit(
	                    Date.valueOf(ldt.toLocalDate()),
	                    Time.valueOf(ldt.toLocalTime())
	            );

	        } catch (Exception ignored) {
	        }
	    }

	    throw new RuntimeException("Unsupported date format: " + dateStr);
	}
	
	

	@Override
	public ResponseModel viewOrientalResponse(String claimNo, String accessBy, String companyGenId) {
		String methodName = "viewOrientalResponse";
		ResponseModel response = new ResponseModel();
		OrientalResponseModel orientalResponseModel = null;
		try {
			log.info("Request : fetch oriendal response by claimNo :  " + claimNo + ", accessBy : " + accessBy
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			OrientalClaimDetails orientalClaimDetails = orientalClaimDetailsRepo.findByClaimNumber(claimNo);

			if (orientalClaimDetails != null) {
				orientalResponseModel = new OrientalResponseModel();
				orientalResponseModel.setClaimDetails(orientalClaimDetails);

				String policyNumber = orientalClaimDetails.getPolicyNumber();
				if (policyNumber != null && !policyNumber.isBlank()) {

					OrientalPolicyDetails orientalPolicyDetails = orientalPolicyDetailsRepo.findByNumber(policyNumber);

					if (orientalPolicyDetails != null) {
						orientalResponseModel.setFetchDetailsLists(List.of(orientalPolicyDetails));
					}

					List<OrientalCoverDetails> orientalCoverDetailsList = orientalCoverDetailsRepo
							.findByOrientalPolicyDetailsGenIdOrderByOrientalCoverDetailsGenIdAsc(
									orientalPolicyDetails.getOrientalPolicyDetailsGenId());

					if (orientalCoverDetailsList != null) {
						orientalResponseModel.setCoverDetails(orientalCoverDetailsList);
					}
				}

				response.setData(orientalResponseModel);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("oriendal response fetched successfully");

			} else {
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("no Data found by claimNo : " + claimNo);

				return response;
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

	public String saveSurveyWizardDetails(OrientalClaimDetails savedOrientalClaimDetails,
			OrientalPolicyDetails savedOrientalPolicyDetails, String companyGenId, Long insurenceGenId) {
		String methodName = "saveSurveyWizardDetails";
		String response = null;

		try {
			log.info(
					"Request : save saveSurveyWizardDetails by claimNo :  " + savedOrientalClaimDetails.getClaimNumber()
							+ "  Method Name" + methodName + " Class : " + this.getClass());

			// vehicle details
			VehicleDetails vehicleDetails = new VehicleDetails();
			vehicleDetails.setCompanyGenId(companyGenId);
			vehicleDetails.setInsurenceGenId(insurenceGenId);

			vehicleDetails.setCompany(savedOrientalPolicyDetails.getPraiDesc11()); // make
			vehicleDetails.setModel(savedOrientalPolicyDetails.getPraiDesc10());
			vehicleDetails
					.setDor(splitDateTime(savedOrientalClaimDetails.getVehicleRegistrationDate()).getDate().toString());
			vehicleDetails.setChassisNo(savedOrientalClaimDetails.getVehicleChasisNumber());

			String mfgTear = savedOrientalClaimDetails.getVehicleYearOfManufacture();
			if (mfgTear != null && !mfgTear.trim().isEmpty()) {
				vehicleDetails.setMfgYear(Long.parseLong(mfgTear));
			}

			vehicleDetails.setMotorNo(savedOrientalClaimDetails.getVehicleEngineNumber());
			vehicleDetails.setCubicCap(savedOrientalClaimDetails.getVehicleCubicCapacity());

			// policy details
			PolicyDetails policyDetails = new PolicyDetails();
			policyDetails.setCompanyGenId(companyGenId);
			policyDetails.setInsurenceGenId(insurenceGenId);

			policyDetails.setNilDep(savedOrientalClaimDetails.getNillDepreciationCover());
			policyDetails.setThirdPartyPolicy(savedOrientalClaimDetails.getThirdPartyInvolved());

			// loss details
			LossDetails lossDetails = new LossDetails();
			lossDetails.setInsurenceGenId(insurenceGenId);
			lossDetails.setCompanyGenId(companyGenId);

			lossDetails.setCauseOfLoss(savedOrientalClaimDetails.getLossDescription());
			lossDetails.setEstimated(savedOrientalClaimDetails.getWorkshopEstimateAmount());

			// Driver perticular
			DriverParticularsDetails driverParticularsDetails = new DriverParticularsDetails();
			driverParticularsDetails.setCompanyGenId(companyGenId);
			driverParticularsDetails.setInsurenceGenId(insurenceGenId);

			driverParticularsDetails.setDriverName(savedOrientalClaimDetails.getDriverName());
			driverParticularsDetails.setLicenceType(savedOrientalClaimDetails.getLicenseType()); // doubt
			driverParticularsDetails.setDlNo(savedOrientalClaimDetails.getLicenseNo()); // doubt
			driverParticularsDetails.setValidUptoNt(DateTimestampFormatter(savedOrientalClaimDetails.getValidFrom())); // doubt
			driverParticularsDetails.setValidUptoTv(DateTimestampFormatter(savedOrientalClaimDetails.getValidUpTo())); // doubt

			// save in db
			policyDetailsRepo.save(policyDetails);
			vehicleDetailsRepo.save(vehicleDetails);
			driverParticularsDetailsRepo.save(driverParticularsDetails);
			lossDetailsRepo.save(lossDetails);

		} catch (Exception e) {
			log.error("Respond : exception occur while saving saveSurveyWizardDetails , error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
		}
		return response;
	}

	@Override
	public ResponseModel saveOrientalFinalSubmission(Long insurenceGenId, String accessBy, String companyGenId) {
		String methodName = "saveOrientalFinalSubmission";
		ResponseModel response = new ResponseModel();
		OrientalResponseModel orientalResponseModel = null;
		String claimNo = "";

		Map<String, Object> surveyWizaddetails = new HashMap<>();
		try {

			log.info("Request : OrientalFinalSubmission by insurenceGenId :  " + insurenceGenId + ", accessBy : "
					+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

			ResponseModel surveyWizaddetailsResponse = saveSurveyWizadService.getSurveyWizad(companyGenId,
					insurenceGenId, accessBy);

//			UserSurveyorBasicDetails userSurveyorBasicDetails=userSurveyorBasicDetailsRepo.findByInsuranceClaimId(insurenceGenId);
			UserSurveyorBasicDetails userSurveyorBasicDetails;

			if (surveyWizaddetailsResponse != null && surveyWizaddetailsResponse.getHttpStatus().equals(HttpStatus.OK)
					&& surveyWizaddetailsResponse.getData() != null) {
				surveyWizaddetails = (Map<String, Object>) surveyWizaddetailsResponse.getData();

				userSurveyorBasicDetails = (UserSurveyorBasicDetails) surveyWizaddetails
						.get("userSurveyorBasicDetails");

				claimNo = userSurveyorBasicDetails.getClaimNo();

				log.info("Request : fetch oriendal response by claimNo :  " + claimNo + ", accessBy : " + accessBy
						+ "  Method Name" + methodName + " Class : " + this.getClass());

				if (claimNo == null && claimNo.trim().equalsIgnoreCase("")) {
					response.setHttpStatus(HttpStatus.NO_CONTENT);
					response.setMessage("no claimNo found by insurenceGenId : " + insurenceGenId);
					return response;
				}
				OrientalClaimDetails orientalClaimDetails = orientalClaimDetailsRepo.findByClaimNumber(claimNo);

				if (orientalClaimDetails != null) {
					orientalResponseModel = new OrientalResponseModel();
					orientalResponseModel.setClaimDetails(orientalClaimDetails);

					String policyNumber = orientalClaimDetails.getPolicyNumber();
					if (policyNumber != null && !policyNumber.isBlank()) {

						OrientalPolicyDetails orientalPolicyDetails = orientalPolicyDetailsRepo
								.findByNumber(policyNumber);

						if (orientalPolicyDetails != null) {
							orientalResponseModel.setFetchDetailsLists(List.of(orientalPolicyDetails));
						}

						List<OrientalCoverDetails> orientalCoverDetailsList = orientalCoverDetailsRepo
								.findByOrientalPolicyDetailsGenIdOrderByOrientalCoverDetailsGenIdAsc(
										orientalPolicyDetails.getOrientalPolicyDetailsGenId());

						if (orientalCoverDetailsList != null) {
							orientalResponseModel.setCoverDetails(orientalCoverDetailsList);
						}

					}

					// mapFinalData
					OrientalFinalSubmissionModel orientalFinalSubmissionModel = mapOrientalRequestData(
							surveyWizaddetails, orientalResponseModel, accessBy);

					InsuranceCompanyLogin insuranceCompanyLogin = insuranceCompanyLoginRepo
							.findByCompanyNameAndCompanyGenId(CommonConstants.ORIENTAL_INCURENCE_COMPANY, companyGenId);

					orientalFinalSubmissionModel.setSurveyorCode(insuranceCompanyLogin.getUserName());

					// save to oriental
					String token = generateAccessToken.getToken(CommonConstants.ORIENTAL_INCURENCE_COMPANY, accessBy,
							companyGenId);

					if (token != null && !token.isBlank()) {

						String jsonString = objectMapper.writeValueAsString(orientalFinalSubmissionModel);

						String encryptedString = Encryption.encryptPayload(jsonString,
								CommonConstants.ORIENTAL_KEY_TYPE);

						Map<String, String> headers = new HashMap<>();
						headers.put("Authorization", "Bearer " + token);
						headers.put("X-SOURCE", CommonConstants.X_SOURCE);
						Map<String, String> encryptedRequest = Map.of("payload", encryptedString);

						HttpCallHelperModel<Map> httpCallHelperModel = new HttpCallHelperModel<>();
						httpCallHelperModel.setAccessBy(accessBy);
						httpCallHelperModel.setCallKey(insurenceGenId.toString());
						httpCallHelperModel
								.setDesc(CommonConstants.ORIENTAL_INCURENCE_COMPANY + " : final Submission ");
						httpCallHelperModel.setCompanyGenId(companyGenId);

						ResponseEntity<Map> orientalResponse = httpCallHelper.post(OrientalFinalSaveUrl,
								encryptedRequest, headers, Map.class, httpCallHelperModel);

//						ResponseEntity<Map> orientalResponse = null;

						if (orientalResponse != null && orientalResponse.getBody() != null) {

							if (orientalResponse.getStatusCode() == HttpStatus.OK) {
//							Map<String, Object> claimViewDetails = orientalResponse.getBody();

								log.info("Respond : save final submission to oriental successfully by claimNo :  "
										+ claimNo + ", accessBy : " + accessBy + "  Method Name" + methodName
										+ " Class : " + this.getClass());

								response.setData(orientalResponse.getBody());
								response.setHttpStatus(orientalResponse.getStatusCode());
								response.setMessage("save final submission to oriental");
							} else {
								log.error("Respond : received error in response from oriental ,response  : "
										+ orientalResponse.getBody() + " -- claimNo :  " + claimNo + ", accessBy : "
										+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

								response.setHttpStatus(orientalResponse.getStatusCode());
								response.setMessage(orientalResponse.getBody());
							}

						} else {
							log.error("Respond : received Null response from oriental -- claimNo :  " + claimNo
									+ ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : "
									+ this.getClass());

							response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
							response.setMessage("received Null response from oriental");

							return response;
						}

					} else {

						log.error("Respond : Issue in generating access token --  insurenceGenId :  " + insurenceGenId
								+ ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : "
								+ this.getClass());

						response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
						response.setMessage("Issue in generating access token");

						return response;
					}

				} else {
					response.setHttpStatus(HttpStatus.NO_CONTENT);
					response.setMessage("no oriendal Data found by claimNo : " + claimNo);

					return response;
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

//	public DateTimeSplit splitDateTime(String dateStr) {
//		String methodName = "createClaimRequest";
//	    if (dateStr == null || dateStr.isBlank()) {
//	        return null;
//	    }
//
//	    try {
//	        DateTimeFormatter formatter =
//	                DateTimeFormatter.ofPattern("M/d/yyyy hh:mm:ss a");
//
//	        LocalDateTime ldt = LocalDateTime.parse(dateStr.trim(), formatter);
//
//	        return new DateTimeSplit(
//	                java.sql.Date.valueOf(ldt.toLocalDate()),
//	                java.sql.Time.valueOf(ldt.toLocalTime())
//	        );
//
//	    } catch (Exception e) {
//	    	log.error("Respond : exception occur while parsinsg date   , error :   " + e.getMessage(),
//					"  Method Name" + methodName + " Class : " + this.getClass());
//	
//	        return null;
//	    }
//	}

	public OrientalFinalSubmissionModel mapOrientalRequestData(Map<String, Object> surveyWizaddetails,
			OrientalResponseModel orientalResponseModel, String accessBy) {
		String methodName = "mapOrientalRequestData";

		OrientalFinalSubmissionModel orientalFinalSubmissionModel = new OrientalFinalSubmissionModel();

		UserSurveyorBasicDetails userSurveyorBasicDetails = (UserSurveyorBasicDetails) surveyWizaddetails
				.get("userSurveyorBasicDetails");
		VehicleDetails vehicleDetails = (VehicleDetails) surveyWizaddetails.get("vehicleForm");
		PolicyDetails policyDetails = (PolicyDetails) surveyWizaddetails.get("policyForm");
		LossDetails lossDetails = (LossDetails) surveyWizaddetails.get("lossDetailsForm");
		DriverParticularsDetails driverParticularsDetails = (DriverParticularsDetails) surveyWizaddetails
				.get("driverParticularsForm");
		ConclusionModel conclusionModel = (ConclusionModel) surveyWizaddetails.get("conclusionForm");
		FinalConclusion finalconclusion = (FinalConclusion) surveyWizaddetails.get("finalconclusionForm");

		Registered userDetails = registeredRepo.findByUserName(userSurveyorBasicDetails.getCompanyGenId());

		orientalFinalSubmissionModel.setSurveyorAppointedDate(userSurveyorBasicDetails.getSurveyorAppointedDate()); // doubt
																													// --done
		orientalFinalSubmissionModel
				.setSurveyorLicenseNo(userDetails.getLicenseNumber() == null ? "0" : userDetails.getLicenseNumber());
		orientalFinalSubmissionModel
				.setClaimType(lossDetails.getCashless().equalsIgnoreCase("Yes") ? "CASHLESS" : "REIMBURSEMENT");
		if (orientalFinalSubmissionModel.getClaimType().equalsIgnoreCase("REIMBURSEMENT")) {
			orientalFinalSubmissionModel.setReimbursementType(lossDetails.getReimbursementType());
		}
		orientalFinalSubmissionModel.setCpoCode(orientalResponseModel.getClaimDetails().getCpoCode());
		orientalFinalSubmissionModel
				.setDealingOffrEmailId(orientalResponseModel.getClaimDetails().getDealingOffrEmailId() == null ? ""
						: orientalResponseModel.getClaimDetails().getDealingOffrEmailId());
//		orientalFinalSubmissionModel.setDealingOffrEmailId(""); 
		orientalFinalSubmissionModel.setPolicyNumber(policyDetails.getPolicyNo());
		orientalFinalSubmissionModel.setPolicyType(policyDetails.getNilDep()); // doubt -- done
		orientalFinalSubmissionModel.setPolicyStartDate(policyDetails.getPolicyFrom());
		orientalFinalSubmissionModel.setPolicyEndDate(policyDetails.getPolicyTo());
		orientalFinalSubmissionModel.setInsuredName(userSurveyorBasicDetails.getInsuredName());
		orientalFinalSubmissionModel.setVehicleRegistrationNumber(vehicleDetails.getRegNo());
		orientalFinalSubmissionModel.setVehicleMake(vehicleDetails.getCompany());
		orientalFinalSubmissionModel.setMakeCode(orientalResponseModel.getFetchDetailsLists().get(0).getMake()); // doubt
																													// need
																													// to
																													// make
																													// master
		orientalFinalSubmissionModel
				.setModelCode(orientalResponseModel.getFetchDetailsLists().get(0).getManufacturer()); // doubt need to
																										// make master
		orientalFinalSubmissionModel.setVehicleModel(vehicleDetails.getModel());
		orientalFinalSubmissionModel.setVehicleRegistrationDate(vehicleDetails.getDor());
		orientalFinalSubmissionModel.setVehicleChasisNumber(vehicleDetails.getChassisNo());
		Long year = vehicleDetails.getMfgYear();

		if (year != null) {
			LocalDate date = LocalDate.of(year.intValue(), 1, 1);
			orientalFinalSubmissionModel.setVehicleYearOfManufacture(year.toString());
		}
		orientalFinalSubmissionModel.setVehicleEngineNumber(vehicleDetails.getMotorNo());
		orientalFinalSubmissionModel.setVehicleCubicCapacity(vehicleDetails.getCubicCap());
		orientalFinalSubmissionModel.setDateOfLoss(lossDetails.getDateOfLoss().toLocalDateTime());
		orientalFinalSubmissionModel.setClaimNo(userSurveyorBasicDetails.getClaimNo());
		orientalFinalSubmissionModel.setClaimIntDate(userSurveyorBasicDetails.getDateOfIntimation().toString()); // doubt
		orientalFinalSubmissionModel.setDelayInIntimationDays(""); // need to calculate // pending

		Date dateOfLoss = (Date) userSurveyorBasicDetails.getDateOfloss();

		Date policyStartDate = userSurveyorBasicDetails.getPolicyStartDate();
		Date policyStartEnd = userSurveyorBasicDetails.getPolicyEndDate();

		boolean isCloseProximity = false;

		if (dateOfLoss != null && policyStartDate != null && policyStartEnd != null) {

			 LocalDate dol = (dateOfLoss instanceof java.sql.Date)
			            ? ((java.sql.Date) dateOfLoss).toLocalDate()
			            : dateOfLoss.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();

			    LocalDate start = (policyStartDate instanceof java.sql.Date)
			            ? ((java.sql.Date) policyStartDate).toLocalDate()
			            : policyStartDate.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();

			    LocalDate end = (policyStartEnd instanceof java.sql.Date)
			            ? ((java.sql.Date) policyStartEnd).toLocalDate()
			            : policyStartEnd.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();

			    long diffStart = Math.abs(ChronoUnit.DAYS.between(start, dol));
			    long diffEnd = Math.abs(ChronoUnit.DAYS.between(dol, end));

			    if (diffStart <= 5 || diffEnd <= 5) {
			        isCloseProximity = true;
			    }
		}
		orientalFinalSubmissionModel.setCloseProximity(isCloseProximity);
		orientalFinalSubmissionModel.setSec64Confirmed(
				orientalResponseModel.getClaimDetails().getSec64VbConfirmed().equalsIgnoreCase("true") ? true : false);
		orientalFinalSubmissionModel
				.setNilDepreciationCover(policyDetails.getNilDep().equalsIgnoreCase("Nil Dep. Policy") ? true : false);

//		DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MM-yyyy");
		LocalDate dorDate = LocalDate.parse(vehicleDetails.getDor());

		if (dorDate != null && dateOfLoss != null) {
			 LocalDate lossDate = (dateOfLoss instanceof java.sql.Date)
			            ? ((java.sql.Date) dateOfLoss).toLocalDate()
			            : dateOfLoss.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();

			    Period period = Period.between(dorDate, lossDate);

			    int ageInMonths = period.getYears() * 12 + period.getMonths();

			    orientalFinalSubmissionModel.setAgeMonth(ageInMonths);
		} else {
			orientalFinalSubmissionModel.setAgeMonth(0);
		}

		orientalFinalSubmissionModel.setLossDescription(lossDetails.getCauseOfLoss());
		orientalFinalSubmissionModel.setDriverPincode(driverParticularsDetails.getPincode()); // pending
		orientalFinalSubmissionModel.setDriverQualification("");
		orientalFinalSubmissionModel.setDriverAddress(driverParticularsDetails.getAddress());
		orientalFinalSubmissionModel.setDriverChargesField("");
		orientalFinalSubmissionModel.setDriverCountry(CommonConstants.DRIVER_COUNTRY);
		orientalFinalSubmissionModel.setDriverState(driverParticularsDetails.getState()); // empty
		orientalFinalSubmissionModel.setDriverCity(driverParticularsDetails.getCity()); // empty
		orientalFinalSubmissionModel.setDriverLicenseTypeCode(driverParticularsDetails.getLicenceTypeCode()); // empty
																												// --
																												// oic
																												// master
		orientalFinalSubmissionModel.setDriverLicenseBadgeNo(""); // empty
		orientalFinalSubmissionModel.setDriverLicenseBadgeIssuingDate("");// doubt
		orientalFinalSubmissionModel
				.setVehicleRtoCode(removeSpaceAndSpecialChar(vehicleDetails.getRegNo()).substring(0, 4)); // doubt -
																											// master
																											// done
		RtoMaster vehicleRto = rtoMasterRepo
				.findByRtoCode(removeSpaceAndSpecialChar(vehicleDetails.getRegNo()).substring(0, 4));
		if (vehicleRto != null) {
			orientalFinalSubmissionModel.setVehicleRtoDesc(vehicleRto.getRtoName());
		} else {
			orientalFinalSubmissionModel.setVehicleRtoDesc("");
		}

		orientalFinalSubmissionModel.setDriverLicenseNoOne(""); // doubt
		orientalFinalSubmissionModel.setDriverLicenseNoTwo(""); // empty
		orientalFinalSubmissionModel.setDriverLicenseNoThree(""); // empty
		orientalFinalSubmissionModel.setDriverName(driverParticularsDetails.getDriverName());
		orientalFinalSubmissionModel.setLicenseNo(driverParticularsDetails.getDlNo());
		orientalFinalSubmissionModel.setLicenseType(driverParticularsDetails.getLicenceType());// doubt -- done
		orientalFinalSubmissionModel.setValidFrom(driverParticularsDetails.getIssuedOn().toLocalDateTime());
		orientalFinalSubmissionModel.setValidUpTo(driverParticularsDetails.getValidUptoTv().toLocalDateTime());
		orientalFinalSubmissionModel
				.setIssueingRto(removeSpaceAndSpecialChar(driverParticularsDetails.getDlNo()).substring(0, 4)); // doubt
																												// -
																												// done
																												// --
																												// master
		orientalFinalSubmissionModel.setRelationshipOfDriver(driverParticularsDetails.getRelationshipOfDriver() != null
				? driverParticularsDetails.getRelationshipOfDriver()
				: "");
		if (policyDetails.getThirdPartyPolicy() != null) {
			orientalFinalSubmissionModel
					.setThirdPartyInvolved(policyDetails.getThirdPartyPolicy().equalsIgnoreCase("Yes") ? true : false); // doubt
																														// --
																														// done
		}

		orientalFinalSubmissionModel.setNameOfWorkshop(userSurveyorBasicDetails.getSurveyLocationName());
		if (lossDetails.getEstimated() != null) {
			orientalFinalSubmissionModel.setWorkshopEstimateAmount(new BigDecimal(lossDetails.getEstimated()));

		} else {
			orientalFinalSubmissionModel.setWorkshopEstimateAmount(new BigDecimal(0));
		}

		orientalFinalSubmissionModel.setWorkshopEstimateDate(lossDetails.getDated().toLocalDateTime()); // empty
		orientalFinalSubmissionModel.setWorkshopGst(userSurveyorBasicDetails.getSurveyLocationGST()); // doubt -- sm
																										// master
																										// workshop --
																										// done

		if (userSurveyorBasicDetails.getSurveyor() != null) {
			Registered surveyor = registeredRepo.findByEmailId(userSurveyorBasicDetails.getCompanyGenId());
			if (surveyor != null) {
				orientalFinalSubmissionModel.setSurveyorName(surveyor.getFullName());
				orientalFinalSubmissionModel.setSurveyorEmail(surveyor.getEmailId());
				orientalFinalSubmissionModel.setSurveyorAddress(surveyor.getLocation()); // doubt
				orientalFinalSubmissionModel.setSurveyorPanNo(surveyor.getPanNumber());
				orientalFinalSubmissionModel.setSurveyorGstNumber(surveyor.getGstNumber());
				orientalFinalSubmissionModel.setSurveyorMobile(String.valueOf(surveyor.getPhoneNo()));
				orientalFinalSubmissionModel.setExpiryDate(toLocalDate(surveyor.getLicenseValidity())); // licence
																											// vaildity
			}
		}

		orientalFinalSubmissionModel.setPolicyTypeCode(orientalResponseModel.getClaimDetails().getPolicyType()); // doubt
																													// //pending
		orientalFinalSubmissionModel.setTypeOfBody(vehicleDetails.getBodyType());
		orientalFinalSubmissionModel.setClassOfVehicle(vehicleDetails.getVehicleType());
		orientalFinalSubmissionModel.setUnladenWeight(vehicleDetails.getUnladenWt());
		orientalFinalSubmissionModel.setRoadTaxPaidUpTo(vehicleDetails.getTaxUpto().toLocalDateTime()); // doubt -- done
		orientalFinalSubmissionModel.setColorOfVehicle(vehicleDetails.getColour());
		orientalFinalSubmissionModel.setTypeOfFuel(vehicleDetails.getFuel());
		orientalFinalSubmissionModel.setRegisteredLadenWeight(vehicleDetails.getLadenWt());
		orientalFinalSubmissionModel.setSeatingCarryingCapacity(vehicleDetails.getSeatingCapacity());
		orientalFinalSubmissionModel.setFitnessValidUpTo(vehicleDetails.getFitnessUpto().toLocalDateTime());
		orientalFinalSubmissionModel.setPermitNumber(vehicleDetails.getPermitNumber());
		orientalFinalSubmissionModel.setTypeOfPermit(vehicleDetails.getPermitType()); // DOUBT // pending -- done
		orientalFinalSubmissionModel.setPermitValidUpTo(vehicleDetails.getPermitValidity().toLocalDateTime());
		orientalFinalSubmissionModel.setAutorizationNumber(vehicleDetails.getAuthorizationNumber());
		orientalFinalSubmissionModel.setValidatityOfAuthorization(""); // empty
		orientalFinalSubmissionModel.setAreaOfOperation(vehicleDetails.getAreaOfOperation());

		if (lossDetails.getSurveyDate() != null && !lossDetails.getSurveyDate().trim().isEmpty()) {

			String surveyDateStr = lossDetails.getSurveyDate();

			Instant instant = Instant.parse(surveyDateStr);

			LocalDateTime dateTime = instant.atZone(ZoneId.systemDefault()).toLocalDateTime();

			String date = dateTime.toLocalDate().toString(); // yyyy-MM-dd

			String time = dateTime.toLocalTime().format(DateTimeFormatter.ofPattern("HH:mm:ss"));

			orientalFinalSubmissionModel.setDateOfSurvey(date);
			orientalFinalSubmissionModel.setTimeOfSurvey(time);
		}

		orientalFinalSubmissionModel
				.setTypeOfSettlement(lossDetails.getCashless().equalsIgnoreCase("Yes") ? "CASHLESS" : "REIMBURSEMENT");
		orientalFinalSubmissionModel.setPlaceOfSurvey(lossDetails.getLocation());
		if (userSurveyorBasicDetails.getDocSubmitted() != null && userSurveyorBasicDetails.getDocSubmitted()) {
			orientalFinalSubmissionModel.setSurveyCompleted(true);
			orientalFinalSubmissionModel.setWhetherVehicleInspected(true);
		} else {
			orientalFinalSubmissionModel.setSurveyCompleted(false);
			orientalFinalSubmissionModel.setWhetherVehicleInspected(false);
		}

		if (driverParticularsDetails.getDlActive() != null
				&& driverParticularsDetails.getDlActive().equalsIgnoreCase("Yes")) {
			orientalFinalSubmissionModel.setDrivingLicenseApplicable(true);
		} else {
			orientalFinalSubmissionModel.setDrivingLicenseApplicable(false);
		}

		if (driverParticularsDetails.getRcActive() != null
				&& driverParticularsDetails.getRcActive().equalsIgnoreCase("Yes")) {
			orientalFinalSubmissionModel.setDrivingLicenseRcVerified(true);
		} else {
			orientalFinalSubmissionModel.setDrivingLicenseRcVerified(false);
		}

		orientalFinalSubmissionModel.setDrivingLicenseRcVerifiedRemarks(driverParticularsDetails.getRcRemark()); // --
																													// rc
																													// active
																													// remark
																													// --
																													// pending
																													// -
																													// done
		if (lossDetails.getSpotSurvey() != null && lossDetails.getSpotSurvey().equalsIgnoreCase("Yes")) {
			orientalFinalSubmissionModel.setSpotSurveyDone(true);
		} else {
			orientalFinalSubmissionModel.setSpotSurveyDone(false);
		}

		orientalFinalSubmissionModel.setSpotSurveyDoneRemarks(lossDetails.getSpotRemark()); // new filed // pending --
																							// done

		orientalFinalSubmissionModel
				.setInitialLossAmount(new BigDecimal(userSurveyorBasicDetails.getProvisionAmount()));
		if (userSurveyorBasicDetails.getInsuredMobile() != null) {
			orientalFinalSubmissionModel.setMobileNoOfClaimant(userSurveyorBasicDetails.getInsuredMobile().toString());
		} else {
			orientalFinalSubmissionModel.setMobileNoOfClaimant("");
		}
		if (userSurveyorBasicDetails.getInsuredEmail() != null) {
			orientalFinalSubmissionModel.setEmailIdOfClaimant(userSurveyorBasicDetails.getInsuredEmail());
		} else {
			orientalFinalSubmissionModel.setEmailIdOfClaimant("");
		}

		if (vehicleDetails.getVehicleType() != null
				&& vehicleDetails.getVehicleType().equals(CommonConstants.COMMERCIAL)) { // pending -- done

			CalculationPartAssessmentPro calculationPartAssessmentPro = calculationPartAssessmentProRepo
					.findByCompanyGenIdAndInsurenceGenId(userSurveyorBasicDetails.getCompanyGenId(),
							userSurveyorBasicDetails.getInsuranceClaimId());
			if (calculationPartAssessmentPro != null) {
				orientalFinalSubmissionModel.setExpectedDateOfCompletionOfRepair(
						calculationPartAssessmentPro.getIssuedOn().toLocalDateTime());
				orientalFinalSubmissionModel.setSubmissionDateOfFinalDocument(
						calculationPartAssessmentPro.getReceivedOn().toLocalDateTime()); // invoice- received

			} else {
				orientalFinalSubmissionModel.setExpectedDateOfCompletionOfRepair(LocalDateTime.now()); // invoice date
				orientalFinalSubmissionModel.setSubmissionDateOfFinalDocument(LocalDateTime.now()); // invoice- received
																									// date
			}
		} else {
			orientalFinalSubmissionModel.setExpectedDateOfCompletionOfRepair(LocalDateTime.now()); // invoice date
			orientalFinalSubmissionModel.setSubmissionDateOfFinalDocument(LocalDateTime.now()); // invoice- received
																								// date

		}

		if (userSurveyorBasicDetails.getSurveyType() != null
				&& userSurveyorBasicDetails.getSurveyType().trim().equalsIgnoreCase("spot")) {
			List<String> observationList = conclusionModel.getObservations();
			if (observationList != null && !observationList.isEmpty()) {
				String observation_desc = IntStream.range(0, observationList.size())
						.mapToObj(i -> (i + 1) + ". " + observationList.get(i)).collect(Collectors.joining("\n"));
				orientalFinalSubmissionModel.setSurveyorObservation(observation_desc); // observation
			}
			orientalFinalSubmissionModel.setFinalRecommendation(conclusionModel.getRemark()); // CONCLUDING REMARK:
			orientalFinalSubmissionModel.setSalvageAmount(new BigDecimal(0));

		} else if (vehicleDetails.getVehicleType() != null
				&& vehicleDetails.getVehicleType().equals(CommonConstants.COMMERCIAL)) {

			ConclusionAssessmentPro conclusionAssessmentPro = conclusionAssessmentProRepo
					.findByCompanyGenIdAndInsurenceGenId(userSurveyorBasicDetails.getCompanyGenId(), userSurveyorBasicDetails.getInsuranceClaimId());
			if(conclusionAssessmentPro!=null) {
				// Excess charges
				OrientalClaimAssessmentExcessRequest compulsoryExcess = new OrientalClaimAssessmentExcessRequest();
				compulsoryExcess.setExcessAmount(conclusionAssessmentPro.getCompulsoryExcess() != null
						? conclusionAssessmentPro.getCompulsoryExcess()
						: new BigDecimal("0.0"));
				compulsoryExcess.setExcessName("Compulsory Excess");

				// Excess 
				OrientalClaimAssessmentExcessRequest voluntarilyExcess = new OrientalClaimAssessmentExcessRequest();
				voluntarilyExcess.setExcessAmount(conclusionAssessmentPro.getVoluntaryImposedExcess() != null
						? conclusionAssessmentPro.getVoluntaryImposedExcess()
						: new BigDecimal("0.0"));
				voluntarilyExcess.setExcessName("Voluntarily Excess");

				orientalFinalSubmissionModel
						.setClaimAssessmentExcessRequests(List.of(compulsoryExcess, voluntarilyExcess));

				orientalFinalSubmissionModel.setFinalRecommendation(conclusionAssessmentPro.getConcludingRemark()); // CONCLUDING
																										// REMARK:
				orientalFinalSubmissionModel.setSalvageAmount(conclusionAssessmentPro.getSalvageCharges() != null
						? conclusionAssessmentPro.getSalvageCharges()
						: new BigDecimal("0.0"));
			}else {
				OrientalClaimAssessmentExcessRequest request = new OrientalClaimAssessmentExcessRequest();
				request.setExcessAmount(new BigDecimal("0.0"));
				request.setExcessName("Compulsory Excess");

				orientalFinalSubmissionModel.setClaimAssessmentExcessRequests(List.of(request));
			}
		}

		else {
			orientalFinalSubmissionModel
					.setSurveyorObservation(htmlToPlainText(finalconclusion.getFinalObservations())); // observation
			orientalFinalSubmissionModel.setFinalRecommendation(htmlToPlainText(finalconclusion.getFinalRemark())); // CONCLUDING
																													// REMARK:
			orientalFinalSubmissionModel.setSalvageAmount((finalconclusion.getSalvageCharges() == null
					|| finalconclusion.getSalvageCharges().trim().equals("")) ? new BigDecimal(0)
							: new BigDecimal(finalconclusion.getSalvageCharges()));

			if (finalconclusion != null) {
				// Excess charges
				OrientalClaimAssessmentExcessRequest compulsoryExcess = new OrientalClaimAssessmentExcessRequest();
				compulsoryExcess.setExcessAmount(finalconclusion.getCompulsoryClause() != null
						? new BigDecimal(finalconclusion.getCompulsoryClause())
						: new BigDecimal("0.0"));
				compulsoryExcess.setExcessName("Compulsory Excess");

				// Excess 
				OrientalClaimAssessmentExcessRequest voluntarilyExcess = new OrientalClaimAssessmentExcessRequest();
				voluntarilyExcess.setExcessAmount(finalconclusion.getOtherDeductibles() != null
						? new BigDecimal(finalconclusion.getCompulsoryClause())
						: new BigDecimal("0.0"));
				voluntarilyExcess.setExcessName("Voluntarily Excess");

				orientalFinalSubmissionModel
						.setClaimAssessmentExcessRequests(List.of(compulsoryExcess, voluntarilyExcess));

				orientalFinalSubmissionModel.setFinalRecommendation(finalconclusion.getFinalRemark()); // CONCLUDING
																										// REMARK:
				orientalFinalSubmissionModel.setSalvageAmount(finalconclusion.getSalvageCharges() != null
						? new BigDecimal(finalconclusion.getSalvageCharges())
						: new BigDecimal("0.0"));
			} else {
				// Excess charges
				OrientalClaimAssessmentExcessRequest request = new OrientalClaimAssessmentExcessRequest();
				request.setExcessAmount(new BigDecimal("0.0"));
				request.setExcessName("Compulsory Excess");

				orientalFinalSubmissionModel.setClaimAssessmentExcessRequests(List.of(request));
			}
		}

		orientalFinalSubmissionModel.setNatureOfAccident(userSurveyorBasicDetails.getNatureOfLoss()); // new filed --
																										// done
		orientalFinalSubmissionModel.setParticularsOfLoss(lossDetails.getCauseOfLoss());

		orientalFinalSubmissionModel.setSurveyorDeclaration(true);

		List<Invoice> invoiceList = invoiceRepository.findByCompanyGenIdAndReferenceNumber(
				userSurveyorBasicDetails.getCompanyGenId(), userSurveyorBasicDetails.getReferenceNo());

		if (invoiceList != null && !invoiceList.isEmpty()) {
			Invoice invoice = invoiceList.get(0);
			if (invoice.getReceiver() != null) {
				orientalFinalSubmissionModel.setOiclGstNo(invoice.getReceiver().getGstn()); // bill to gst no in fee
				orientalFinalSubmissionModel.setBillingStateCode(String.valueOf(invoice.getReceiver().getStateCode()));
				orientalFinalSubmissionModel.setBillingState(invoice.getReceiver().getState());
				orientalFinalSubmissionModel.setBillingStateName(invoice.getReceiver().getState());
				orientalFinalSubmissionModel.setSurveyorGstInvoiceNo(invoice.getInvoiceNo());

				if (invoice.getDate() != null && !invoice.getDate().trim().equals("")) {
					String dateStr = invoice.getDate();

					LocalDateTime ldt = parseToLocalDateTime(dateStr);

					orientalFinalSubmissionModel.setSurveyorGstInvoiceDate(ldt);
				}

				List<Item> itemsList = itemRepo.findByInvoiceId(invoice.getId());

				List<OridentalSurveyorChargesRequest> chargesList = (itemsList != null && !itemsList.isEmpty())
						? itemsList.stream().map(item -> {
							OridentalSurveyorChargesRequest charge = new OridentalSurveyorChargesRequest();

							String chargeName = item.getDescription();

							if (chargeName != null && chargeName.trim().matches(CommonConstants.CHARGE_PROFESSIONAL_FEE
									+ "|" + CommonConstants.CHARGE_PHOTO_CHARGES)) {
								charge.setChargesName(chargeName);
							} else if (chargeName != null
									&& chargeName.trim().matches(CommonConstants.CHARGE_CONVEYANCE)) {
								charge.setChargesName(CommonConstants.CHARGE_TRAVELING_EXPENSES);
							} else {
								charge.setChargesName(CommonConstants.CHARGE_OTHERS);
							}

							charge.setChargesAmount(new BigDecimal(item.getTotal()));

							return charge;
						}).toList()
						: List.of(createCharge("Travelling Expenses"), createCharge("Professional Fee"));

				orientalFinalSubmissionModel.setClaimAssessmentSurveyorChargesRequest(chargesList);

			} else {
				orientalFinalSubmissionModel.setOiclGstNo(""); // bill to gst no in fee bill
				orientalFinalSubmissionModel.setBillingStateCode("");
			}

		} else {
			throw new IllegalArgumentException("No invoice Details found");
		}

		orientalFinalSubmissionModel.setDriverDateOfBirth(driverParticularsDetails.getDob().toLocalDateTime());

		OrientalInvoiceRequest orientalInvoice = new OrientalInvoiceRequest();
		orientalInvoice.setGstType("IGST");
		orientalInvoice.setInvoiceNumber("134"); // invoice no.
		orientalInvoice.setInvoiceDate(LocalDate.of(2025, 5, 7)); // invoice date -- fee bill
		orientalInvoice.setInvoiceAmount(new BigDecimal("4000")); // -- Subtotal
		orientalInvoice.setInvoiceGstAmount(new BigDecimal("200")); // -- Total Invoice Value

		OrientalLineItemRequest item = new OrientalLineItemRequest();
		item.setId(userSurveyorBasicDetails.getInsuranceClaimId().toString());
		item.setItemCode("ITM_003");
		item.setItemDesc("Non-Metalic Parts");
		item.setAmount(new BigDecimal("1000"));
		item.setIgstRate(18);
		item.setEstimatedAmount(new BigDecimal("1000"));
		item.setEstimatedAmountRemark("test");
		item.setCgstRate(0);
		item.setSgstRate(0);
		item.setItemDepreciationRate(10);
		item.setHsnCode("kjhghjkl");
		item.setItemSubType("sdfgh");
		item.setSideDesc("BOTTOM");

		orientalInvoice.setLineItemRequests(List.of(item));

		orientalFinalSubmissionModel.setInvoiceRequests(List.of(orientalInvoice));

		List<OrientalCoverRequest> coverRequestList = orientalResponseModel.getCoverDetails().stream().map(cover -> {
			OrientalCoverRequest req = new OrientalCoverRequest();

			req.setId(cover.getOrientalCoverDetailsGenId() != null ? cover.getOrientalCoverDetailsGenId().toString()
					: "");
			req.setCoverCode(cover.getPurchaseCode());
			req.setCover(cover.getPurchaseDesc());
			return req;
		}).toList();

		orientalFinalSubmissionModel.setCoverRequestList(coverRequestList);

		List<OrientalDocumentRequest> docList = new ArrayList<>();

		List<OrientalDocumentRequest> uploadedDriverLicense = mapAndUploadDocumentToOriental(userSurveyorBasicDetails,
				DocumentTypes.ORIENTAL_DRIVING_LICENSE, accessBy);

		if (uploadedDriverLicense != null && !uploadedDriverLicense.isEmpty()) {
			docList.addAll(uploadedDriverLicense);
		}

		List<OrientalDocumentRequest> uploadedPhotographs = mapAndUploadDocumentToOriental(userSurveyorBasicDetails,
				DocumentTypes.ORIENTAL_PHOTOGRAPHS, accessBy);

		if (uploadedPhotographs != null && !uploadedPhotographs.isEmpty()) {
			docList.addAll(uploadedPhotographs);
		}

		List<OrientalDocumentRequest> uploadedReInspectionReport = mapAndUploadDocumentToOriental(
				userSurveyorBasicDetails, DocumentTypes.ORIENTAL_RE_INSPECTION_REPORT, accessBy);

		if (uploadedReInspectionReport != null && !uploadedReInspectionReport.isEmpty()) {
			docList.addAll(uploadedReInspectionReport);
		}

		List<OrientalDocumentRequest> uploadedInvoices = mapAndUploadDocumentToOriental(userSurveyorBasicDetails,
				DocumentTypes.ORIENTAL_INVOICE, accessBy);

		if (uploadedInvoices != null && !uploadedInvoices.isEmpty()) {
			docList.addAll(uploadedInvoices);
		}

		List<OrientalDocumentRequest> uploadedDischargeVoucher = mapAndUploadDocumentToOriental(
				userSurveyorBasicDetails, DocumentTypes.ORIENTAL_DISCHARGE_VOUCHER, accessBy);

		if (uploadedDischargeVoucher != null && !uploadedDischargeVoucher.isEmpty()) {
			docList.addAll(uploadedDischargeVoucher);
		}

		List<OrientalDocumentRequest> uploadedWorkshop_Estimate = mapAndUploadDocumentToOriental(
				userSurveyorBasicDetails, DocumentTypes.ORIENTAL_WORKSHOP_ESTIMATE, accessBy);

		if (uploadedWorkshop_Estimate != null && !uploadedWorkshop_Estimate.isEmpty()) {
			docList.addAll(uploadedWorkshop_Estimate);
		}

		List<OrientalDocumentRequest> uploadedOtherDocument = mapAndUploadDocumentToOriental(userSurveyorBasicDetails,
				DocumentTypes.ORIENTAL_OTHER_DOCUMENT, accessBy);

		if (uploadedOtherDocument != null && !uploadedOtherDocument.isEmpty()) {
			docList.addAll(uploadedOtherDocument);
		}

		orientalFinalSubmissionModel.setDocumentList(docList);

//		OrientalDocumentRequest doc1 = new OrientalDocumentRequest();
//		doc1.setId("");
//		doc1.setDocumentType("PHOTOGRAPHS");
//		doc1.setDocumentTypeDesc("Photographs");
//		doc1.setIdentificationNumber("ID-123456789");
//		doc1.setDocumentComment("Valid until 2025");
//		doc1.setDocumentName("ABHA Card (1)");
//		doc1.setDocumentExtension("pdf");
//		doc1.setObjectKey("CLIENTDOC/PARAMOUNT/771001_31_2025_00000009/a7ce9908-9d22-4bc3-9028-911f96d34c78.pdf");
//
//		OrientalDocumentRequest doc2 = new OrientalDocumentRequest();
//		doc2.setId("");
//		doc2.setDocumentType("WORKSHOP_ESTIMATE");
//		doc2.setDocumentTypeDesc("Workshop Repair Estimate");
//		doc2.setIdentificationNumber("ID-123456789");
//		doc2.setDocumentComment("Valid until 2025");
//		doc2.setDocumentName("Policy Document");
//		doc2.setDocumentExtension("pdf");
//		doc2.setObjectKey("CLIENTDOC/PARAMOUNT/771001_31_2025_00000009/a7ce9908-9d22-4bc3-9028-911f96d34c78.pdf");
//
//		orientalFinalSubmissionModel.setDocumentList(List.of(doc1, doc2));

		return orientalFinalSubmissionModel;
	}

	private List<OrientalDocumentRequest> mapAndUploadDocumentToOriental(
			UserSurveyorBasicDetails userSurveyorBasicDetails, String document, String accessBy) {
		String methodName = "mapAndUploadDocumentToOriental";
		List<OrientalDocumentRequest> orientalDocumentRequest = new ArrayList<>();

		try {

			List<FinalDocumentSubmission> docList = finalDocumentSubmissionRepo.findByDocName(document,
					userSurveyorBasicDetails.getInsuranceClaimId());

			for (int i = 0; i < docList.size(); i++) {
				FinalDocumentSubmission doc = docList.get(i);
				String docUUId = doc.getDocUuid();
				String referenceNo = doc.getReferenceNo();
				String fileType = doc.getDocType();

				if (docUUId != null && !docUUId.isBlank() && referenceNo != null && !referenceNo.isBlank()
						&& fileType != null && !fileType.isBlank()) {
					ResponseEntity<ResponseModel> dmsResponse = fileSystem.getFileByUuidAndReffDMS(docUUId, referenceNo,
							CommonConstants.DOC_TYPE_FOLDER_DOCUMENT);

					if (dmsResponse != null) {
						log.info("Respond :successfully fetch " + document + " byteStream from DMS" + " Method Name"
								+ methodName + " Class : " + this.getClass());

						FileSystemResponseModel apacheModel = objectMapper.convertValue(dmsResponse.getBody().getData(),
								FileSystemResponseModel.class);

						if (apacheModel == null || apacheModel.getBase64Data() == null) {
							log.error(
									"Respond : Null Base64Data -- document sent to oriental failed --  insurenceGenId :  "
											+ userSurveyorBasicDetails.getInsuranceClaimId() + ", document : "
											+ document + ", DocumentId : " + doc.getDocumentId() + ", accessBy : "
											+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

							continue;
						}

						byte[] decodedBytes = Base64.getDecoder().decode(apacheModel.getBase64Data());

						ResponseModel docResponse = requestDocumentUploadUrl(userSurveyorBasicDetails.getClaimNo(),
								decodedBytes, fileType, document, userSurveyorBasicDetails.getInsuranceClaimId(),
								accessBy, userSurveyorBasicDetails.getCompanyGenId());

						if (docResponse != null && docResponse.getData() != null) {
							Map<String, Object> body = (Map<String, Object>) docResponse.getData();

							OrientalDocumentRequest doc1 = new OrientalDocumentRequest();
							doc1.setId(doc.getDocumentId() + "");
							doc1.setDocumentType(document);
							doc1.setDocumentTypeDesc(document + "_" + i);
							doc1.setIdentificationNumber(doc.getInsurenceGenId() + "");
							doc1.setDocumentComment("Company Gen Id : " + doc.getCompanyGenId());
//							doc1.setDocumentName(doc.getDocName());
							doc1.setDocumentExtension(fileType);
							doc1.setObjectKey(body.get("objectKey").toString());

							String fileName = doc.getDocName();

							if (fileName != null && fileName.contains(".")) {
								fileName = fileName.substring(0, fileName.lastIndexOf('.'));
							}

							doc1.setDocumentName(fileName);

							orientalDocumentRequest.add(doc1);

						} else {
							log.error(
									"Respond : Null response -- document sent to oriental failed --  insurenceGenId :  "
											+ userSurveyorBasicDetails.getInsuranceClaimId() + ", accessBy : "
											+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());
						}

					}
				} else {
					log.error("Respond : invalid parameter --document sent to oriental failed --  insurenceGenId :  "
							+ userSurveyorBasicDetails.getInsuranceClaimId() + ", accessBy : " + accessBy
							+ "  Method Name" + methodName + " Class : " + this.getClass());
				}

			}

		} catch (Exception e) {
			log.error("Respond : exception occur while uploading document to oriendal response  , error :   "
					+ e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());

			e.printStackTrace();

			throw new RuntimeException(
					"Exception occurred while uploading document to oriental response: " + e.getLocalizedMessage(), e);
		}

		return orientalDocumentRequest;
	}

	@Override
	@Transactional(rollbackOn = Exception.class)
	public ResponseModel requestDocumentUploadUrl(String claimNo, byte[] fileData, String fileType, String documentType,
			Long insuranceGenId, String accessBy, String companyGenId) {

		ResponseModel response = new ResponseModel();

		try {
			log.info("Requesting OIC Upload URL for Claim: " + claimNo);

			Map<String, String> requestMap = Map.of("referenceNo", claimNo, "fileType", fileType);

			String jsonString = new ObjectMapper().writeValueAsString(requestMap);
			String encrypted = Encryption.encryptPayload(jsonString, CommonConstants.ORIENTAL_KEY_TYPE);

			String token = generateAccessToken.getToken(CommonConstants.ORIENTAL_INCURENCE_COMPANY, accessBy,
					companyGenId);

			Map<String, String> headers = new HashMap<>();
			headers.put("Authorization", "Bearer " + token);
			headers.put("X-SOURCE", CommonConstants.X_SOURCE);

			HttpCallHelperModel<Map> httpCallHelperModel = new HttpCallHelperModel<>();
			httpCallHelperModel.setAccessBy(accessBy);
			httpCallHelperModel.setCallKey(insuranceGenId.toString());
			httpCallHelperModel.setDesc(CommonConstants.ORIENTAL_INCURENCE_COMPANY + " : Upload URL");
			httpCallHelperModel.setCompanyGenId(companyGenId);

			ResponseEntity<Map> oicResponse = httpCallHelper.post(docUploadUrl, Map.of("payload", encrypted), headers,
					Map.class, httpCallHelperModel);

			if (oicResponse.getStatusCode() == HttpStatus.OK && oicResponse.getBody() != null) {

				Map<String, Object> body = oicResponse.getBody();

				String objectKey = body.get("objectKey").toString();
				String url = body.get("url").toString();

				OrientalDocumentDetails doc = new OrientalDocumentDetails();
				doc.setInsuranceClaimId(insuranceGenId);
				doc.setClaimNumber(claimNo);
				doc.setObjectKey(objectKey);
				doc.setDocumentExtension(fileType);

				doc.setDocumentType(documentType);
				doc.setDocumentTypeDesc("Other Document");

				doc.setDocumentName(documentType);

				doc.setStatus("PENDING");
				doc.setCreatedBy(accessBy);
				doc.setCreatedDtm(new Timestamp(System.currentTimeMillis()));

				doc.setS3Url(url);

				docRepo.save(doc);

				// sent binary to oriental
				ResponseModel orientalResponse = uploadDocumentToOrientalS3(url, fileData, fileType, accessBy,
						companyGenId, insuranceGenId);

				response.setData(body);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Upload URL generated and saved");

			}

		} catch (Exception e) {
			log.error("Error in requestDocumentUploadUrl: ", e);
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}

		return response;
	}

	@Override
	public ResponseModel uploadDocumentToOrientalS3(String s3Url, byte[] fileData, String fileExtension,
			String accessBy, String companyGenId, Long insuranceGenId) {
		ResponseModel response = new ResponseModel();
		try {
			log.info("Starting Automated Binary PUT to S3 URL...");

			RestTemplate restTemplate = new RestTemplate();

//	        HttpHeaders headers = new HttpHeaders();
			String contentType = "";
			// ✅ MUST match Content-Type used while generating pre-signed URL
			if ("pdf".equalsIgnoreCase(fileExtension)) {
				contentType = MediaType.APPLICATION_PDF.toString();
			} else if ("png".equalsIgnoreCase(fileExtension)) {
				contentType = MediaType.IMAGE_PNG.toString();
			} else if ("jpg".equalsIgnoreCase(fileExtension) || "jpeg".equalsIgnoreCase(fileExtension)) {
				contentType = MediaType.IMAGE_JPEG.toString();
			} else {
				contentType = MediaType.APPLICATION_OCTET_STREAM.toString();
			}

//	        HttpEntity<byte[]> requestEntity = new HttpEntity<>(fileData, headers);
//
//	        ResponseEntity<String> s3Response = restTemplate.exchange(
//	                s3Url,
//	                HttpMethod.PUT,
//	                requestEntity,
//	                String.class
//	        );
//	        
			Map<String, String> headers = new HashMap<>();
			headers.put("Content-Type", contentType);

			HttpCallHelperModel<Map> httpCallHelperModel = new HttpCallHelperModel<>();
			httpCallHelperModel.setAccessBy(accessBy);
			httpCallHelperModel.setCallKey(insuranceGenId.toString());
			httpCallHelperModel.setDesc(CommonConstants.ORIENTAL_INCURENCE_COMPANY + " : Upload URL");
			httpCallHelperModel.setCompanyGenId(companyGenId);

			ResponseEntity<Map> oicResponse = httpCallHelper.put(s3Url, fileData, headers, Map.class,
					httpCallHelperModel);

			if (oicResponse.getStatusCode() == HttpStatus.OK) {
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Document successfully pushed to Oriental S3");
				log.info("OIC S3 Upload Success: {}", oicResponse.getStatusCode());
			} else {
				response.setHttpStatus(oicResponse.getStatusCode());
				response.setMessage("OIC S3 rejected the upload: " + oicResponse.getStatusCode());
			}

		} catch (Exception e) {
			log.error("S3 PUT Execution Error: ", e.getLocalizedMessage());
			response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
			response.setMessage("Error : " + e.getLocalizedMessage());

		}

		return response;
	}

	@Override
	public ResponseModel saveOrientalClaimRequest(long insurenceGenId, String abbrivation, String insurer,
			String claimNo, String accessBy, String companyGenId) {
		String methodName = "saveOrientalClaimRequest";
		ResponseModel response = new ResponseModel();
		String encryptedString = null;
		String policyNumber = "";
		String proposalNumber = "";
		ObjectMapper mapper = new ObjectMapper();
//		Map<String, Object> map = new HashMap<>();
		OrientalClaimDetails savedOrientalClaimDetails = null;
		OrientalPolicyDetails savedOrientalPolicyDetails = null;
		OrientalResponseModel orientalResponseModel = null;
		try {
			log.info("Request : save Oriental ClaimRequest - claim by claimNo :  " + claimNo + ", accessBy : "
					+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

			UserSurveyorBasicDetails userSurveyorBasicDetails = userSurveyorBasicDetailsRepo
					.findByInsuranceClaimId(insurenceGenId);

			if (userSurveyorBasicDetails == null) {
				log.info("Request : No UserSurveyorBasicDetails found by insurenceGenId  :  " + insurenceGenId
						+ ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No case found by insurenceGenId : " + insurenceGenId);
			}

			// claim details
			ResponseModel cliamResponse = viewClaim(claimNo, accessBy, companyGenId);
			if (cliamResponse.getHttpStatus().equals(HttpStatus.OK)) {

				Map<String, Object> data = (Map<String, Object>) cliamResponse.getData();
				Map<String, Object> claimFetchDetail = (Map<String, Object>) data.get("claimFetchDetail");

				OrientalClaimDetails orientalClaimDetailsReponse = mapper.convertValue(claimFetchDetail,
						OrientalClaimDetails.class);

				OrientalClaimDetails orientalClaimDetails = orientalClaimDetailsRepo
						.findByClaimNumber(orientalClaimDetailsReponse.getClaimNumber());
				if (orientalClaimDetails != null) {
					BeanUtils.copyProperties(orientalClaimDetailsReponse, orientalClaimDetails,
							"orientalClaimDetailsGenId", "createdDtm", "updatedDtm", "createdBy", "updatedBy");
					orientalClaimDetails.setUpdatedBy(accessBy);
					orientalClaimDetails.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
				} else {
					orientalClaimDetails = orientalClaimDetailsReponse;
					orientalClaimDetails.setCreatedBy(accessBy);
				}
				policyNumber = orientalClaimDetails.getPolicyNumber();
				savedOrientalClaimDetails = orientalClaimDetailsRepo.save(orientalClaimDetails);

			} else {
				return cliamResponse;
			}

			// policy details
			Map<String, Object> request = new HashMap<>();
			request.put("poilcyNumber", policyNumber.trim());
			request.put("proposalNumber", proposalNumber);

			String jsonString = mapper.writeValueAsString(request);

			encryptedString = Encryption.encryptPayload(jsonString, CommonConstants.ORIENTAL_KEY_TYPE);
			String token = generateAccessToken.getToken(CommonConstants.ORIENTAL_INCURENCE_COMPANY, accessBy,
					companyGenId);

			if (token != null && !token.isBlank()) {
				Map<String, String> headers = Map.of("Authorization", "Bearer " + token);
				Map<String, String> encryptedRequest = Map.of("payload", encryptedString);

				log.info("Request : fetch policy details from oriendal by policyNumber :  " + policyNumber
						+ ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

				HttpCallHelperModel<Map> httpCallHelperModel = new HttpCallHelperModel<>();
				httpCallHelperModel.setAccessBy(accessBy);
				httpCallHelperModel.setCallKey(claimNo);
				httpCallHelperModel
						.setDesc(CommonConstants.ORIENTAL_INCURENCE_COMPANY + " : createClaimRequest policy details ");
				httpCallHelperModel.setCompanyGenId(companyGenId);

				ResponseEntity<Map> orientalResponse = httpCallHelper.post(orientalPolicyDetailsViewUrl,
						encryptedRequest, headers, Map.class, httpCallHelperModel);

				if (orientalResponse != null && orientalResponse.getBody() != null) {
					if (orientalResponse.getStatusCode() == HttpStatus.OK
							&& orientalResponse.getBody().get("status").toString().equalsIgnoreCase("SUCCESS")) {

						log.info("Respond : policy details fetched from oriendal successfully by policyNumber :  "
								+ policyNumber + ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : "
								+ this.getClass());

//						Map<String, Object> policyFetchDetail = (Map<String, Object>) orientalResponse.getBody().get("fetchDetailsLists");
//					    Map<String, Object> policyFetchDetail = (Map<String, Object>) data.get("fetchDetailsLists");

						orientalResponseModel = mapper.convertValue(orientalResponse.getBody(),
								OrientalResponseModel.class);

						if (savedOrientalClaimDetails != null) {
							orientalResponseModel.setClaimDetails(savedOrientalClaimDetails);
						}

						if (orientalResponseModel.getFetchDetailsLists() != null
								&& !orientalResponseModel.getFetchDetailsLists().isEmpty()
								&& orientalResponseModel.getFetchDetailsLists().get(0) != null) {

							OrientalPolicyDetails orientalPolicyDetails = orientalPolicyDetailsRepo
									.findByNumber(policyNumber);

							if (orientalPolicyDetails == null) {
								orientalPolicyDetails = new OrientalPolicyDetails();
								orientalPolicyDetails.setLogCreatedBy(accessBy);
							} else {
								orientalPolicyDetails.setLogUpdatedBy(accessBy);
								orientalPolicyDetails.setLogUpdatedDtm(new Timestamp(System.currentTimeMillis()));
							}

							BeanUtils.copyProperties(orientalResponseModel.getFetchDetailsLists().get(0),
									orientalPolicyDetails, "orientalPolicyDetailsGenId", "logUpdatedDtm",
									"logCreatedBy", "logUpdatedBy");

							savedOrientalPolicyDetails = orientalPolicyDetailsRepo.save(orientalPolicyDetails);

							orientalResponseModel.getFetchDetailsLists().set(0, savedOrientalPolicyDetails);

							log.info("Respond : saved oriental policy details successfully by policyNumber :  "
									+ policyNumber + ", accessBy : " + accessBy + "  Method Name" + methodName
									+ " Class : " + this.getClass());

							if (orientalResponseModel.getCoverDetails() != null
									&& !orientalResponseModel.getCoverDetails().isEmpty()) {

								List<OrientalCoverDetails> orientalCoverDetailsModelList = orientalResponseModel
										.getCoverDetails();
								List<OrientalCoverDetails> orientalCoverDetailsList = orientalCoverDetailsRepo
										.findByOrientalPolicyDetailsGenIdOrderByOrientalCoverDetailsGenIdAsc(
												savedOrientalPolicyDetails.getOrientalPolicyDetailsGenId());

								int i = 0;
								for (; i < orientalCoverDetailsList.size(); i++) {
									if (orientalCoverDetailsModelList == null || orientalCoverDetailsModelList.isEmpty()
											|| orientalCoverDetailsModelList.size() <= i) {
										break;
									}
									OrientalCoverDetails orientalCoverDetails = orientalCoverDetailsList.get(i);
									OrientalCoverDetails orientalCoverDetailsModel = orientalCoverDetailsModelList
											.get(i);

									orientalCoverDetails.setOrientalPolicyDetailsGenId(
											savedOrientalPolicyDetails.getOrientalPolicyDetailsGenId());
									orientalCoverDetails.setPurchaseCode(orientalCoverDetailsModel.getPurchaseCode());
									orientalCoverDetails.setPurchaseDesc(orientalCoverDetailsModel.getPurchaseDesc());
									orientalCoverDetails
											.setPurchasePremiumLC1(orientalCoverDetailsModel.getPurchasePremiumLC1());
									orientalCoverDetails.setPurchaseRate(orientalCoverDetailsModel.getPurchaseRate());
									orientalCoverDetails.setPurchaseSiFc(orientalCoverDetailsModel.getPurchaseSiFc());
									orientalCoverDetails.setUpdatedBy(accessBy);
									orientalCoverDetails.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));

									orientalCoverDetailsList.set(i, orientalCoverDetails);
								}
								for (; i < orientalCoverDetailsModelList.size(); i++) {

									OrientalCoverDetails orientalCoverDetails = new OrientalCoverDetails();
									OrientalCoverDetails orientalCoverDetailsModel = orientalCoverDetailsModelList
											.get(i);

									orientalCoverDetails.setOrientalPolicyDetailsGenId(
											savedOrientalPolicyDetails.getOrientalPolicyDetailsGenId());
									orientalCoverDetails.setPurchaseCode(orientalCoverDetailsModel.getPurchaseCode());
									orientalCoverDetails.setPurchaseDesc(orientalCoverDetailsModel.getPurchaseDesc());
									orientalCoverDetails
											.setPurchasePremiumLC1(orientalCoverDetailsModel.getPurchasePremiumLC1());
									orientalCoverDetails.setPurchaseRate(orientalCoverDetailsModel.getPurchaseRate());
									orientalCoverDetails.setPurchaseSiFc(orientalCoverDetailsModel.getPurchaseSiFc());
									orientalCoverDetails.setCreatedBy(accessBy);

									orientalCoverDetailsList.add(orientalCoverDetails);
								}

								List<OrientalCoverDetails> savedOrientalCoverDetailsList = orientalCoverDetailsRepo
										.saveAll(orientalCoverDetailsList);
								orientalResponseModel.setCoverDetails(savedOrientalCoverDetailsList);

								log.info("Respond : saved oriental cover details successfully by policyNumber :  "
										+ policyNumber + ", OrientalPolicyDetailsGenId : "
										+ savedOrientalPolicyDetails.getOrientalPolicyDetailsGenId() + ", accessBy : "
										+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());
							}
						}

					} else {
						log.error("Respond : received error in response from oriental ,response  : "
								+ orientalResponse.getBody() + " -- policyNumber :  " + policyNumber + ", accessBy : "
								+ accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

						response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
						response.setMessage("received Null response from oriental");
					}

				} else {
					log.error("Respond : received Null response from oriental -- policyNumber :  " + policyNumber
							+ ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : "
							+ this.getClass());

					response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
					response.setMessage("received Null response from oriental");

					return response;
				}

			} else {

				log.error("Respond : Issue in generating access token --  policyNumber :  " + policyNumber
						+ ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

				response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
				response.setMessage("Issue in generating access token");

				return response;
			}

			log.info("Request : saved successfully --  Oriental ClaimRequest - claim by claimNo :  " + claimNo
					+ ", accessBy : " + accessBy + "  Method Name" + methodName + " Class : " + this.getClass());

			userSurveyorBasicDetails.setInsurerAbbreviation(abbrivation);
			userSurveyorBasicDetails.setInsurerName(insurer);
			userSurveyorBasicDetails.setClaimNo(claimNo);
			userSurveyorBasicDetailsRepo.save(userSurveyorBasicDetails);

			response.setData(orientalResponseModel);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("saved successfully --  Oriental ClaimRequest");

		} catch (Exception e) {
			log.error("Respond : exception occur while saving Oriental ClaimRequest   , error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());

			e.printStackTrace();
		}
		return response;
	}

	private OridentalSurveyorChargesRequest createCharge(String name) {
		OridentalSurveyorChargesRequest charge = new OridentalSurveyorChargesRequest();
		charge.setChargesName(name);
		charge.setChargesAmount(new BigDecimal("0.0"));
		return charge;
	}

	private String removeSpaceAndSpecialChar(String str) {
		if (str == null) {
			return "";
		}

		return str.replaceAll("[^a-zA-Z0-9]", "");
	}

	private String htmlToPlainText(String html) {
		if (html == null)
			return "";

		html = html.replace("\\n", "").replace("\\t", "").trim();

		return Jsoup.parse(html).text();
	}
	
	public static LocalDate toLocalDate(Object date) {

	    if (date == null) return null;

	    if (date instanceof LocalDate) {
	        return (LocalDate) date;
	    }

	    if (date instanceof java.sql.Date) {
	        return ((java.sql.Date) date).toLocalDate();
	    }

	    if (date instanceof java.sql.Timestamp) {
	        return ((java.sql.Timestamp) date)
	                .toInstant()
	                .atZone(ZoneId.systemDefault())
	                .toLocalDate();
	    }

	    if (date instanceof java.util.Date) {
	        return ((java.util.Date) date)
	                .toInstant()
	                .atZone(ZoneId.systemDefault())
	                .toLocalDate();
	    }

	    if (date instanceof String) {
	        String str = (String) date;

	        try {
	            return LocalDate.parse(str); // yyyy-MM-dd
	        } catch (Exception e) {
	            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MM-yyyy");
	            return LocalDate.parse(str, formatter);
	        }
	    }

	    throw new IllegalArgumentException("Unsupported date type: " + date.getClass());
	}
	
	public static LocalDateTime parseToLocalDateTime(String dateStr) {

	    if (dateStr == null || dateStr.trim().isEmpty()) return null;

	    try {
	        return LocalDateTime.parse(dateStr,
	                DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss"));
	    } catch (Exception ignored) {}

	    try {
	        return LocalDate.parse(dateStr,
	                DateTimeFormatter.ofPattern("dd/MM/yyyy"))
	                .atStartOfDay();
	    } catch (Exception ignored) {}

	    try {
	        return LocalDate.parse(dateStr)
	                .atStartOfDay();
	    } catch (Exception ignored) {}

	    throw new IllegalArgumentException("Unsupported date format: " + dateStr);
	}
	

}

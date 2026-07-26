package com.insuretech.survey.utils;

import java.sql.Timestamp;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.insuretech.survey.constant.CommonConstants;
import com.insuretech.survey.entity.AccessToken;
import com.insuretech.survey.entity.AccessTokenHistory;
import com.insuretech.survey.entity.InsuranceCompanyLogin;
import com.insuretech.survey.helper.HttpCallHelper;
import com.insuretech.survey.model.HttpCallHelperModel;
import com.insuretech.survey.repo.AccessTokenHistoryRepo;
import com.insuretech.survey.repo.AccessTokenRepo;
import com.insuretech.survey.repo.InsuranceCompanyLoginRepo;

import jakarta.transaction.Transactional;

@Component
public class GenerateAccessToken {

	@Autowired
	AccessTokenRepo accessTokenRepo;

	@Autowired
	AccessTokenHistoryRepo accessTokenHistoryRepo;

	@Autowired
	HttpCallHelper httpCallHelper;

	@Value("${Login_URL}")
	private String orientalLoginUrl;

	@Autowired
	InsuranceCompanyLoginRepo insuranceCompanyLoginRepo;

	Logger log = LoggerFactory.getLogger(GenerateAccessToken.class);

	public String getToken(String company, String accessBy, String companyGenId) {
		String methodName = "getToken";
		Boolean isExpired = false;

		try {
			log.info("Request : getToken for company :  " + company + ", accessBy : " + accessBy + "  Method Name"
					+ methodName + " Class : GenerateAccessToken");

			if (company == null || company.isEmpty() || company.isBlank()) {
				log.info("Response : Invalid company : " + company + ", accessBy : " + accessBy + "  Method Name"
						+ methodName + " Class : GenerateAccessToken");
				return null;
			} else {
				AccessToken accessToken = accessTokenRepo.findByCompanyNameAndCompanyGenId(company,companyGenId);

				if (accessToken != null) {
					LocalDateTime updatedTime = accessToken.getUpdatedDtm().toLocalDateTime();
					LocalDateTime now = LocalDateTime.now();

					long hours = Duration.between(updatedTime, now).toHours();

					if (hours < 24) {
						log.info("Response : Token fetched successfully for company : " + company + ", accessBy : "
								+ accessBy + "  Method Name" + methodName + " Class : GenerateAccessToken");
						return accessToken.getToken();
					} else {
						isExpired = true;
					}
				} else {
					isExpired = true;
				}
				if (isExpired) {
					log.info("Response : Token expired for company : " + company + ", accessBy : " + accessBy
							+ "  Method Name" + methodName + " Class : GenerateAccessToken");

					String token = generateNewToken(company, accessBy, companyGenId);
					return token;
				}
			}

		} catch (Exception e) {
			log.error(
					"Respond : exception occur while fetching AccessToken for company :  ," + company + ", accessBy : "
							+ accessBy + ", error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : GenerateAccessToken");
			e.printStackTrace();
		}

		return null;
	}

	@Transactional(rollbackOn = Exception.class)
	private String generateNewToken(String company, String accessBy, String companyGenId) {
		String methodName = "getToken";
		Boolean isFirstTime = true;
		String token = null;
		try {
			log.info("Request : generate New Token for company :  " + company + ", accessBy : " + accessBy
					+ "  Method Name" + methodName + " Class : GenerateAccessToken");

			if (company == null || company.isEmpty() || company.isBlank()) {
				log.info("Response : Invalid company : " + company + ", accessBy : " + accessBy + "  Method Name"
						+ methodName + " Class : GenerateAccessToken");
				return null;
			} else {
				AccessToken accessToken = accessTokenRepo.findByCompanyNameAndCompanyGenId(company,companyGenId);
				AccessTokenHistory accessTokenHistory = new AccessTokenHistory();

				if (accessToken == null) {
					accessToken = new AccessToken();
					accessToken.setCreatedBy(accessBy);
					accessToken.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
					accessToken.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
				} else {
					accessToken.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
					accessToken.setUpdatedBy(accessBy);

					accessTokenHistory.setAccessTokenGenId(accessToken.getAccessTokenGenId());
					accessTokenHistory.setCompanyName(company);
					accessTokenHistory.setToken(accessToken.getToken());
					accessTokenHistory.setCreatedBy(accessBy);
					accessTokenHistory.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
					accessTokenHistory.setCompanyGenId(companyGenId);
					
					isFirstTime = false;

				}
				token = getTokenByLogin(company, accessBy, companyGenId);
				if (token == null) {
					throw new RuntimeException("Issue in generating token from login API");
				} else {
					accessToken.setCompanyName(company);
					accessToken.setToken(token);
					accessToken.setCompanyGenId(companyGenId);
				}

				AccessToken savedAccessToken = accessTokenRepo.save(accessToken);

				if (!isFirstTime) {
					accessTokenHistory.setExpiredDtm(savedAccessToken.getUpdatedDtm());
					accessTokenHistoryRepo.save(accessTokenHistory);
				}

				log.info("Response : generate New Token successfully for company : " + company + ", accessBy : "
						+ accessBy + "  Method Name" + methodName + " Class : GenerateAccessToken");

			}

		} catch (Exception e) {
			log.error(
					"Respond : exception occur while fetching AccessToken for company :  ," + company + ", accessBy : "
							+ accessBy + ", error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : GenerateAccessToken");
			e.printStackTrace();
		}

		return token;
	}

	private String getTokenByLogin(String company, String accessBy, String companyGenId) {
		String methodName = "getTokenByLogin";
		ObjectMapper mapper = new ObjectMapper();
		try {
			log.info("Request : get Token By Login for company :  " + company + ", accessBy : " + accessBy
					+ "  Method Name" + methodName + " Class : GenerateAccessToken");

			if (company == null || company.isEmpty() || company.isBlank()) {
				log.info("Response : Invalid company : " + company + ", accessBy : " + accessBy + "  Method Name"
						+ methodName + " Class : GenerateAccessToken");
				return null;
			} else {
				Map<String, String> request = new HashMap<>();
				if (company.trim().equalsIgnoreCase(CommonConstants.ORIENTAL_INCURENCE_COMPANY)) {

					InsuranceCompanyLogin insuranceCompanyLogin = insuranceCompanyLoginRepo
							.findByCompanyNameAndCompanyGenId(CommonConstants.ORIENTAL_INCURENCE_COMPANY, companyGenId);

					if (insuranceCompanyLogin == null) {
						log.error("Respond : No Login credential found in db  for company :  ," + company
								+ ", companyGenId : " + companyGenId + ", accessBy : " + accessBy + "  Method Name"
								+ methodName + " Class : GenerateAccessToken");
						return null;
					}
					
					Map<String, Object> loginPayload = new HashMap<>();
					loginPayload.put("userName", insuranceCompanyLogin.getUserName());
					loginPayload.put("password", insuranceCompanyLogin.getPassword());
					
					String jsonString = mapper.writeValueAsString(loginPayload);

					String encryptedString = Encryption.encryptPayload(jsonString, CommonConstants.ORIENTAL_KEY_TYPE);
					
					request = Map.of("payload",encryptedString);
				}

				String jsonString = mapper.writeValueAsString(request);
				
				HttpCallHelperModel<Map> httpCallHelperModel=new HttpCallHelperModel<>();
				httpCallHelperModel.setAccessBy(accessBy);
				httpCallHelperModel.setCallKey(company);
				httpCallHelperModel.setDesc("token generation");
				httpCallHelperModel.setCompanyGenId(companyGenId);
				ResponseEntity<Map> response = httpCallHelper.post(orientalLoginUrl, jsonString, null, Map.class,httpCallHelperModel);

				if (response != null) {
					log.info("Response : Token fetched by login successfully for company : " + company + ", accessBy : "
							+ accessBy + "  Method Name" + methodName + " Class : GenerateAccessToken");
					return response.getBody().get("token").toString();
				}

			}

		} catch (Exception e) {
			log.error(
					"Respond : exception occur while get Token By Login for company :  ," + company + ", accessBy : "
							+ accessBy + ", error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : GenerateAccessToken");
			e.printStackTrace();
		}

		return null;
	}

}

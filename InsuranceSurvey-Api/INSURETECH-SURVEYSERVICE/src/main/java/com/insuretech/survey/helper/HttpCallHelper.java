package com.insuretech.survey.helper;

import java.net.URI;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.insuretech.survey.entity.ExternalApiCallDetails;
import com.insuretech.survey.model.HttpCallHelperModel;
import com.insuretech.survey.repo.ExternalApiCallDetailsRepo;

@Component
public class HttpCallHelper {

	private static final Logger log = LoggerFactory.getLogger(HttpCallHelper.class);

	@Autowired
	private RestTemplate restTemplate;
	
	@Autowired
	ExternalApiCallDetailsRepo externalApiCallDetailsRepo;

	private final ObjectMapper objectMapper = new ObjectMapper();

	// ---------- POST ----------
	public <T> ResponseEntity<T> post(String url, Object requestBody, Map<String, String> headers,
			Class<T> responseType,HttpCallHelperModel<T> httpCallHelperModel) {

		return callApi(url, HttpMethod.POST, requestBody, headers, responseType,httpCallHelperModel);
	}

	// ---------- GET ----------
	public <T> ResponseEntity<T> get(String url, Map<String, String> headers, Class<T> responseType,HttpCallHelperModel<T> httpCallHelperModel) {

		return callApi(url, HttpMethod.GET, null, headers, responseType,httpCallHelperModel);
	}

	// ---------- PUT ----------
	public <T> ResponseEntity<T> put(String url, Object requestBody, Map<String, String> headers,
			Class<T> responseType,HttpCallHelperModel<T> httpCallHelperModel) {

		return callApi(url, HttpMethod.PUT, requestBody, headers, responseType,httpCallHelperModel);
	}

	// ---------- COMMON API CALL ----------
	private <T> ResponseEntity<T> callApi(String url, HttpMethod method, Object requestBody,
			Map<String, String> headers, Class<T> responseType,HttpCallHelperModel<T> httpCallHelperModel) {
		
		ResponseEntity<T> response=null;
		long startTime = System.currentTimeMillis();

		HttpHeaders httpHeaders = new HttpHeaders();

		if (headers != null) {
			headers.forEach(httpHeaders::set);
		}

//		httpHeaders.setContentType(MediaType.APPLICATION_JSON);
//
//		HttpEntity<Object> entity = new HttpEntity<>(requestBody, httpHeaders);
		
//		String curl=buildCurl(url, method, httpHeaders, requestBody);

     
        if (!httpHeaders.containsKey(HttpHeaders.CONTENT_TYPE)) {
            httpHeaders.setContentType(MediaType.APPLICATION_JSON);
        }

     
        HttpEntity<?> entity;
        if (requestBody instanceof byte[]) {
            entity = new HttpEntity<>((byte[]) requestBody, httpHeaders);
        } else {
            entity = new HttpEntity<>(requestBody, httpHeaders);
        }

   
        String curl;
        if (requestBody instanceof byte[]) {
            curl = buildCurlBinary(url, method, httpHeaders);
        } else {
            curl = buildCurl(url, method, httpHeaders, requestBody);
        }

		
		// Log CURL
		log.info("HTTP CURL REQUEST : {}", curl);

//		ResponseEntity<T> response = restTemplate.exchange(url, method, entity, responseType);
		
		try {
			
			URI uri = UriComponentsBuilder
			        .fromUriString(url)
			        .build(true)
			        .toUri();
			
		    response = restTemplate.exchange(uri, method, entity, responseType);
		} catch (Exception ex) {
		    log.error("HTTP CALL FAILED: {}", ex.getMessage(), ex);

		    httpCallHelperModel.setCurl(curl);
		    httpCallHelperModel.setError(ex.getMessage());
		    saveHttpCall(httpCallHelperModel);
		    throw ex; 
		}

		long endTime = System.currentTimeMillis();

		log.info("HTTP RESPONSE STATUS : {} | TIME TAKEN : {} ms", response.getStatusCode(), (endTime - startTime));
		
		httpCallHelperModel.setCurl(curl);
		httpCallHelperModel.setResponse(response);
		
		saveHttpCall(httpCallHelperModel);

		return response;
	}

	// ---------- CURL BUILDER ----------
	private String buildCurl(String url, HttpMethod method, HttpHeaders headers, Object body) {

		StringBuilder curl = new StringBuilder("curl --location --request ").append(method.name()).append(" '")
				.append(url).append("'");

		headers.forEach((key, values) -> {
			for (String value : values) {
				curl.append(" \\\n  --header '").append(key).append(": ").append(value).append("'");
			}
		});

		if (body != null) {
			try {
				String json = objectMapper.writeValueAsString(body);

				curl.append(" \\\n  --data-raw '").append(json).append("'");

			} catch (Exception e) {
				log.error("Error converting body to JSON", e);
			}
		}

		return curl.toString();
	}
    
	@Async
	private void saveHttpCall(HttpCallHelperModel<?> httpCallHelperModel) {
		String methodName = "saveHttpCall";
		try {
			log.info("Request : saving http call -- accessBy : " + httpCallHelperModel.getAccessBy()
					+", callKey : "+httpCallHelperModel.getCallKey() + "  Method Name" + methodName + " Class : GenerateAccessToken");
			
			ExternalApiCallDetails externalApiCallDetails=new ExternalApiCallDetails();
			
			externalApiCallDetails.setCurl(httpCallHelperModel.getCurl());
			
			externalApiCallDetails.setError(httpCallHelperModel.getError());
			externalApiCallDetails.setCallKey(httpCallHelperModel.getCallKey());
			externalApiCallDetails.setDescription(httpCallHelperModel.getDesc());
			externalApiCallDetails.setCreatedBy(httpCallHelperModel.getAccessBy());
			externalApiCallDetails.setCompanyGenId(httpCallHelperModel.getCompanyGenId());
			
			
			if (httpCallHelperModel.getResponse() != null && httpCallHelperModel.getResponse().getBody() != null) {
		        String json = objectMapper.writeValueAsString(httpCallHelperModel.getResponse().getBody());
		        externalApiCallDetails.setResponse(json);
		        externalApiCallDetails.setHttpStatusCode(httpCallHelperModel.getResponse().getStatusCodeValue());
		    } else {
		        externalApiCallDetails.setResponse(null);
		    }
			
			externalApiCallDetailsRepo.save(externalApiCallDetails);
			
			log.info("Request : saved successfully http call -- accessBy : " + httpCallHelperModel.getAccessBy()
			+", callKey : "+httpCallHelperModel.getCallKey() + "  Method Name" + methodName + " Class : GenerateAccessToken");
			

		} catch (Exception e) {
			log.error(
					"Respond : exception occur while saving http call --  accessBy : "
							+ httpCallHelperModel.getAccessBy() +", callKey : "+httpCallHelperModel.getCallKey() + ", error :   " + e.getMessage(),
					"  Method Name" + methodName + " Class : GenerateAccessToken");
		}
	}
	
	 // ---------- BINARY CURL BUILDER ----------
    private String buildCurlBinary(String url, HttpMethod method, HttpHeaders headers) {

        StringBuilder curl = new StringBuilder("curl --location --request ")
                .append(method.name()).append(" '").append(url).append("'");

        headers.forEach((key, values) -> {
            for (String value : values) {
                curl.append(" \\\n  --header '").append(key).append(": ").append(value).append("'");
            }
        });

        curl.append(" \\\n  --data-binary '@file'");

        return curl.toString();
    }

}
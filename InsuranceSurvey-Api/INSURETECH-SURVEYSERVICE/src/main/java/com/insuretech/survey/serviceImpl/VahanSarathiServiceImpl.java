package com.insuretech.survey.serviceImpl;

import com.insuretech.survey.model.TransportRequest;
import com.insuretech.survey.service.VahanSarathiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class VahanSarathiServiceImpl implements VahanSarathiService {

    @Autowired
    private RestTemplate restTemplate;

    @Value("${apisetu.base-url}") private String baseUrl;
    @Value("${apisetu.api-key}") private String apiKey;
    @Value("${apisetu.client-id}") private String clientId;
    @Value("${apisetu.endpoint.rc}") private String rcPath;
    @Value("${apisetu.endpoint.dl}") private String dlPath;
    @Value("${apisetu.endpoint.fitness}") private String fitPath;

    @Override
    public String getVehicleRC(TransportRequest request) {
        return callGovApi(rcPath, request);
    }

    @Override
    public String getDrivingLicense(TransportRequest request) {
        return callGovApi(dlPath, request);
    }

    @Override
    public String getFitnessCertificate(TransportRequest request) {
        return callGovApi(fitPath, request);
    }

    private String callGovApi(String endpoint, TransportRequest request) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Accept", MediaType.APPLICATION_XML_VALUE);
        headers.set("X-APISETU-APIKEY", apiKey);
        headers.set("X-APISETU-CLIENTID", clientId);

        HttpEntity<TransportRequest> entity = new HttpEntity<>(request, headers);
        
        try {
            ResponseEntity<String> response = restTemplate.exchange(
                baseUrl + endpoint, HttpMethod.POST, entity, String.class);
            return response.getBody();
        } catch (Exception e) {
            return "Error calling Gov API: " + e.getMessage();
        }
    }
}
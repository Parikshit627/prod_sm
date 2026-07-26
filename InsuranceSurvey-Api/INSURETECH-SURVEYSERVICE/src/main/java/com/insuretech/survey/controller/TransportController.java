package com.insuretech.survey.controller;

import com.insuretech.survey.model.TransportRequest;
import com.insuretech.survey.service.VahanSarathiService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/v1/transport")
public class TransportController {

    @Autowired
    private VahanSarathiService vahanService;

    @PostMapping("/verify-rc")
    public Object verifyRC(@RequestBody TransportRequest request, @RequestParam String companyGenId) {
        String methodName = "verifyRC";
        try {
            log.info("Request : Fetching RC data for Company: {}, Method Name: {}, Class: {}", 
                     companyGenId, methodName, this.getClass().getName());
            return vahanService.getVehicleRC(request);
        } catch (Exception e) {
            log.error("An error occurred while fetching RC details for company: {}", companyGenId, e);
            return null;
        }
    }

    @PostMapping("/verify-dl")
    public Object verifyDL(@RequestBody TransportRequest request, @RequestParam String companyGenId) {
        String methodName = "verifyDL";
        try {
            log.info("Request : Fetching DL data for Company: {}, Method Name: {}, Class: {}", 
                     companyGenId, methodName, this.getClass().getName());
            return vahanService.getDrivingLicense(request);
        } catch (Exception e) {
            log.error("An error occurred while fetching DL details", e);
            return null;
        }
    }

    @PostMapping("/verify-fitness")
    public Object verifyFitness(@RequestBody TransportRequest request, @RequestParam String companyGenId) {
        String methodName = "verifyFitness";
        try {
            log.info("Request : Fetching Fitness data for Company: {}, Method Name: {}, Class: {}", 
                     companyGenId, methodName, this.getClass().getName());
            return vahanService.getFitnessCertificate(request);
        } catch (Exception e) {
            log.error("An error occurred while fetching Fitness details", e);
            return null;
        }
    }
}
package com.insuretech.survey.service;


import com.insuretech.survey.model.TransportRequest;

public interface VahanSarathiService {
    String getVehicleRC(TransportRequest request);
    String getDrivingLicense(TransportRequest request);
    String getFitnessCertificate(TransportRequest request);
}
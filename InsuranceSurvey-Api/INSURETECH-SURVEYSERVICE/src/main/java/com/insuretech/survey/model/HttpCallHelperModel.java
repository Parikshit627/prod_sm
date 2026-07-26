package com.insuretech.survey.model;

import org.springframework.http.ResponseEntity;

import lombok.Data;

@Data
public class HttpCallHelperModel<T> {

    private ResponseEntity<T> response;
    private String curl;
    private String desc;
    private String accessBy;
    private String callKey;
    private String error;
    private String companyGenId;

    public T getBody() {
        return response != null ? response.getBody() : null;
        
    }
}
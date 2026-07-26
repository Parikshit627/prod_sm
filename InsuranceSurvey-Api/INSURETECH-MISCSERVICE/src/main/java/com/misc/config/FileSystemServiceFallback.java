package com.misc.config;

import org.springframework.stereotype.Component;

import com.misc.model.ResponseModel;

@Component
public class FileSystemServiceFallback implements FileSystemService {

    @Override
    public ResponseModel deleteFileByReferenceNoAndUid(String uuid, String referenceNo, String uploadType) {

        ResponseModel response = new ResponseModel();
        response.setMessage("File service is currently unavailable. Please try later.");
        response.setHttpStatus(org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE);

        return response;
    }
}
package com.insuretech.survey.model;

import java.sql.Timestamp;

import lombok.Data;

@Data
public class ContactUsModel {
	
    private Long id;
    private String userEmail;
    private String userPhone;
    private String subject;
    private String description;

    private Timestamp createdAt;
}

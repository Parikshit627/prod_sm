package com.insuretech.survey.model;

import lombok.Data;

@Data
public class OrientalDocumentRequest {
	  private String id;
	    private String documentType;
	    private String documentTypeDesc;
	    private String identificationNumber;
	    private String documentComment;
	    private String documentName;
	    private String documentExtension;
	    private String objectKey;
}


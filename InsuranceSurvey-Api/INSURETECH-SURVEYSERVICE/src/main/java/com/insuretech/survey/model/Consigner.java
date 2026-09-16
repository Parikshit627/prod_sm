package com.insuretech.survey.model;


import jakarta.persistence.Column;
import lombok.Data;

@Data
public class Consigner {
	  private String name;
	    private String address;
	    private String email;
	    private String contact;
	    private String phone;
	    private String gstin;
	    private String state;
	    private String stateCode;
	   

}

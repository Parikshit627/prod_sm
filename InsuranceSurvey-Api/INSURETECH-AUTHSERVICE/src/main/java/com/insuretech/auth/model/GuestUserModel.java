package com.insuretech.auth.model;

import java.sql.Date;
import java.util.List;

import lombok.Data;

@Data
public class GuestUserModel {

    private String email;
    private String mobile;
    private String password;
    private long count;
    private String vehicleNo;
    private String companyName;

	
}

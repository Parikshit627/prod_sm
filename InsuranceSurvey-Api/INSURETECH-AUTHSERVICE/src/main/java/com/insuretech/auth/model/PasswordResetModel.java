package com.insuretech.auth.model;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PasswordResetModel{
	private String userType;
	private String userName;
	private long phoneNo;
    private String panNumber;
    private String newPassword;;
    
	
	
	
}

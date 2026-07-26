package com.insuretech.survey.model;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@NoArgsConstructor
@AllArgsConstructor
@Setter
@Getter
@ToString
public class OrientalLoginResponse {

	private String userName;
	private String firstName;
	private String lastName;
	private String emailId;
	private String roles;
	private String roleDescription;
	private String loggedInTime;
	private String token;

}

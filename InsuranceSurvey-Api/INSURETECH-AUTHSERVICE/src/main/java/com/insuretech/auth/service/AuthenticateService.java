package com.insuretech.auth.service;

import com.insuretech.auth.model.AuthDetailModel;
import com.insuretech.auth.model.GuestUserModel;
import com.insuretech.auth.model.ResponseModel;

public interface AuthenticateService {

	ResponseModel authenticateCredential(AuthDetailModel authDetails);

	ResponseModel getCreditUsed(String userName);

	ResponseModel authenticateCredentialSurveyor(AuthDetailModel authDetails);

	ResponseModel authenticateForGuestUser(GuestUserModel authDetails);

	ResponseModel getAllCounts();

	ResponseModel getCreditHistory(String userName);

	ResponseModel updateUserCredit(String userName, long assignedCredit);
	
	ResponseModel brandingDetails();

}

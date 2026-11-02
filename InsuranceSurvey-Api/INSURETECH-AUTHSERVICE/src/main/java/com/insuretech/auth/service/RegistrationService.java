package com.insuretech.auth.service;

import java.util.List;

import com.insuretech.auth.model.AllModuleRequestsModel;
import com.insuretech.auth.model.GuestUserModel;
import com.insuretech.auth.model.ResponseModel;
import com.insuretech.auth.model.SaveUserRegistrationModel;

public interface RegistrationService {

	ResponseModel saveCompanyRegistration(SaveUserRegistrationModel saveUserRegistrationModel);
	
	ResponseModel getCompanyRegistrationByCompanyRegGenId(String companyRegGenId);

	ResponseModel findDuplicateByEmail(String emailId);

	ResponseModel findDuplicateByPhone(long phoneNo);

	ResponseModel upadateRegistrationDetails(SaveUserRegistrationModel saveUserRegistrationModel);

	ResponseModel findRegistrationDetails(String userName, String companyRegGenId);
	
	ResponseModel getAllService();

	ResponseModel saveAnotherRegistration(SaveUserRegistrationModel saveUserRegistrationModel);
    
	ResponseModel getUserByBranch(Long branchId,String companyGenId,String professionalType);
	
	ResponseModel getUserByCompanyGenId(String companyGenId,String professionalType);
	
	ResponseModel updateUserActiveStatus(Long regId,Boolean locked);

	ResponseModel saveGuestUser(GuestUserModel guestUserModel);
	
	ResponseModel checkDuplicateAbbrevation(String abbrevation);
	
//	ResponseModel generateNextInvoiceNo(String regCode, String companyGenId);
	
//	  change --parikshit -- start -19-02-2025
	 ResponseModel getAllModuleRequests(AllModuleRequestsModel allModuleRequestsModel);
	// change --parikshit -- end -19-02-2025
	 
	 //change --aayush -- start 14-08-2026
	 ResponseModel getInsurenceCompanyIssuedCode(
		        String companyGenId,
		        String companyAbb
		);
		//change --aayush -- end 14-08-2026
	 
	 
	 //change --aayush -- start 30-10-2026
	 ResponseModel getUsersByMultipleCompanyGenIds(
			    List<String> companyGenIds,
			    String professionalType
			);
	 //change --aayush -- end 30-10-2026
	 
}

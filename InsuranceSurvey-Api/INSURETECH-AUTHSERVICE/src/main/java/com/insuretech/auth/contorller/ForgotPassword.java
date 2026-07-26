package com.insuretech.auth.contorller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.insuretech.auth.model.AuthDetailModel;
import com.insuretech.auth.model.GuestUserModel;
import com.insuretech.auth.model.PasswordResetModel;
import com.insuretech.auth.model.ResponseModel;
import com.insuretech.auth.service.AuthenticateService;
import com.insuretech.auth.service.ForgotPasswordService;

@RestController
@RequestMapping("/resetPassword")
public class ForgotPassword {

	Logger log = LoggerFactory.getLogger(RegistrationController.class);

	@Autowired
	ForgotPasswordService forgotPasswordService;

	@PostMapping("/forgotPass")
	public ResponseModel authenticateCredential(@RequestBody PasswordResetModel passwordResetModel) {
		String methodName = "forgotPass";
		try {
			
			return forgotPasswordService.forgotPass(passwordResetModel);

		} catch (Exception e) {
			log.error("An error occurred while authenticate the Credential entered by the user: ", e);
			return null;
		}
	}
	
	@GetMapping("/forgotPass/test")
	public ResponseEntity<String> testForgotPassAPI() {
	    return ResponseEntity.ok("Forgot Password API is up and running!");
	}
}

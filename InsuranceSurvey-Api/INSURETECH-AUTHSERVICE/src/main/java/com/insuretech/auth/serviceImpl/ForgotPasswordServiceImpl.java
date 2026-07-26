package com.insuretech.auth.serviceImpl;



import java.sql.Timestamp;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.insuretech.auth.entity.GuestUserDetails;
import com.insuretech.auth.entity.Registered;
import com.insuretech.auth.model.PasswordResetModel;
import com.insuretech.auth.model.ResponseModel;
import com.insuretech.auth.service.ForgotPasswordService;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class ForgotPasswordServiceImpl extends AbstractMasterRepository implements ForgotPasswordService {
	
//	@Override
//	public ResponseModel forgotPass(PasswordResetModel passwordResetModel) {
//	    String methodName = "forgotPass";
//	    log.info("[{}] - Forgot password request received for user: {}", methodName, passwordResetModel.getUserName());
//
//	    ResponseModel response = new ResponseModel();
//
//	    try {
//	        Optional<Registered> userOptional = registeredRepo.findByUserNameAndPanNumberAndPhoneNo(
//	                passwordResetModel.getUserName(),
//	                passwordResetModel.getPanNumber(),
//	                passwordResetModel.getPhoneNo()
//	        );
//
//	        if (userOptional.isPresent()) {
//	            Registered user = userOptional.get();
//
//	            // STEP 1: Only verification
//	            if (passwordResetModel.getNewPassword() == null || passwordResetModel.getNewPassword().isBlank()) {
//	                log.info("[{}] - User verified successfully. Ready to set new password.", methodName);
//
//	                response.setMessage("User verified successfully. Proceed to set new password.");
//	                response.setData(passwordResetModel);
//
//	                response.setHttpStatus(200);
//	                return response;
//	            }
//
//	            // STEP 2: Password update
//	            log.info("[{}] - Password reset for verified user: {}", methodName, user.getUserName());
//	            user.setAuthPassword(passwordResetModel.getNewPassword()); // No password encoder
//	            registeredRepo.save(user);
//                response.setData(passwordResetModel);
//	            response.setMessage("Password updated successfully");
//	            response.setHttpStatus(200);
//	            return response;
//
//	        } else {
//	            // User not found — log reason
//	            Optional<Registered> userByUserName = registeredRepo.findAll().stream()
//	                    .filter(r -> r.getUserName().equals(passwordResetModel.getUserName()))
//	                    .findFirst();
//
//	            if (userByUserName.isEmpty()) {
//	                log.warn("[{}] - Username '{}' not registered.", methodName, passwordResetModel.getUserName());
//	                response.setMessage("Username is not registered");
//	                response.setHttpStatus(404);
//	                return response;
//	            }
//
//	            Registered user = userByUserName.get();
//
//	            if (!user.getPanNumber().equals(passwordResetModel.getPanNumber())) {
//	                log.warn("[{}] - Invalid PAN number for user '{}'.", methodName, user.getUserName());
//	                response.setMessage("Invalid PAN number");
//	                response.setHttpStatus(400);
//	                return response;
//	            }
//
//	            if (user.getPhoneNo() != passwordResetModel.getPhoneNo()) {
//	                log.warn("[{}] - Invalid phone number for user '{}'.", methodName, user.getUserName());
//	                response.setMessage("Invalid phone number");
//	                response.setHttpStatus(400);
//	                return response;
//	            }
//
//	            // Shouldn't reach here but fallback
//	            log.warn("[{}] - Unknown verification issue for user '{}'.", methodName, user.getUserName());
//	            response.setMessage("Verification failed");
//	            response.setHttpStatus(400);
//	            return response;
//	        }
//
//	    } catch (Exception e) {
//	        log.error("[{}] - Exception occurred: {}", methodName, e.getMessage(), e);
//	        response.setMessage("Internal server error");
//	        response.setHttpStatus(500);
//	        return response;
//	    }
//	}
//

	
	
	@Override
	public ResponseModel forgotPass(PasswordResetModel passwordResetModel) {
	    String methodName = "forgotPass";
	    log.info("[{}] - Forgot password request received for user: {}, Type: {}", methodName, passwordResetModel.getUserName(), passwordResetModel.getUserType());

	    ResponseModel response = new ResponseModel();

	    try {
	        if (passwordResetModel.getUserType().equalsIgnoreCase("Guest")) {
	            log.info("[{}] - Handling as Guest user.", methodName);

	            Optional<GuestUserDetails> guestUserOptional = guestUserRepository.findByEmailAndMobile(
	                    passwordResetModel.getUserName(),  // Using email as userName
	                    String.valueOf(passwordResetModel.getPhoneNo())
	            );

	            if (guestUserOptional.isPresent()) {
	                GuestUserDetails guestUser = guestUserOptional.get();

	                // Step 1: Verify only
	                if (passwordResetModel.getNewPassword() == null || passwordResetModel.getNewPassword().isBlank()) {
	                    log.info("[{}] - Guest user verified. Proceed to set new password for email: {}", methodName, guestUser.getEmail());
	                    response.setMessage("Guest user verified successfully. Proceed to set new password.");
	                    response.setHttpStatus(200);
	                    response.setData(passwordResetModel);
	                    return response;
	                }

	                // Step 2: Set new password
	                guestUser.setPassword(passwordResetModel.getNewPassword());
	                guestUser.setUpdatedDate(new Timestamp(System.currentTimeMillis()));
	                guestUserRepository.save(guestUser);

	                log.info("[{}] - Password updated successfully for guest user: {}", methodName, guestUser.getEmail());
	                response.setMessage("Password updated successfully for guest user.");
	                response.setHttpStatus(200);
	                response.setData(passwordResetModel);
	                return response;

	            } else {
	                // Email or Phone not matched
	                boolean emailExists = guestUserRepository.findAll().stream()
	                        .anyMatch(g -> g.getEmail().equalsIgnoreCase(passwordResetModel.getUserName()));

	                boolean phoneExists = guestUserRepository.findAll().stream()
	                        .anyMatch(g -> g.getMobile().equals(String.valueOf(passwordResetModel.getPhoneNo())));

	                if (!emailExists) {
	                    log.warn("[{}] - Guest user email '{}' not registered.", methodName, passwordResetModel.getUserName());
	                    response.setMessage("Guest email is not registered.");
	                    response.setHttpStatus(404);
	                    return response;
	                }

	                if (!phoneExists) {
	                    log.warn("[{}] - Guest user phone '{}' not registered.", methodName, passwordResetModel.getPhoneNo());
	                    response.setMessage("Guest phone number is not registered.");
	                    response.setHttpStatus(404);
	                    return response;
	                }

	                log.warn("[{}] - Guest user verification failed.", methodName);
	                response.setMessage("Guest user verification failed.");
	                response.setHttpStatus(400);
	                return response;
	            }

	        } else {
	            // === Registered User Block ===
	            Optional<Registered> userOptional = registeredRepo.findByUserNameAndPanNumberAndPhoneNoAndProfessionalType(
	                    passwordResetModel.getUserName(),
	                    passwordResetModel.getPanNumber(),
	                    passwordResetModel.getPhoneNo(),
	                    passwordResetModel.getUserType()
	            );

	            if (userOptional.isPresent()) {
	                Registered user = userOptional.get();

	                // STEP 1: Only verification
	                if (passwordResetModel.getNewPassword() == null || passwordResetModel.getNewPassword().isBlank()) {
	                    log.info("[{}] - Registered user verified. Ready to set new password for user: {}", methodName, user.getUserName());

	                    response.setMessage("User verified successfully. Proceed to set new password.");
	                    response.setHttpStatus(200);
	                    response.setData(passwordResetModel);
	                    return response;
	                }

	                // STEP 2: Password update
	                log.info("[{}] - Password reset for registered user: {}", methodName, user.getUserName());
	                user.setAuthPassword(passwordResetModel.getNewPassword());
	                registeredRepo.save(user);

	                response.setMessage("Password updated successfully for registered user.");
	                response.setHttpStatus(200);
	                response.setData(passwordResetModel);
	                return response;

	            } else {
	                Optional<Registered> userByUserName = registeredRepo.findAll().stream()
	                        .filter(r -> r.getUserName().equals(passwordResetModel.getUserName()))
	                        .findFirst();

	                if (userByUserName.isEmpty()) {
	                    log.warn("[{}] - Username '{}' is not registered.", methodName, passwordResetModel.getUserName());
	                    response.setMessage("Username is not registered.");
	                    response.setHttpStatus(404);
	                    return response;
	                }

	                Registered user = userByUserName.get();

	                if (!user.getPanNumber().equals(passwordResetModel.getPanNumber())) {
	                    log.warn("[{}] - Invalid PAN for user '{}'.", methodName, user.getUserName());
	                    response.setMessage("Invalid PAN number.");
	                    response.setHttpStatus(400);
	                    return response;
	                }

	                if (user.getPhoneNo() != passwordResetModel.getPhoneNo()) {
	                    log.warn("[{}] - Invalid phone number for user '{}'.", methodName, user.getUserName());
	                    response.setMessage("Invalid phone number.");
	                    response.setHttpStatus(400);
	                    return response;
	                }
	                
	                if (!user.getProfessionalType().equals(passwordResetModel.getUserType())) {
	                    log.warn("[{}] - Invalid Professional Type '{}'.", methodName, user.getUserName());
	                    response.setMessage("Invalid Professional Type");
	                    response.setHttpStatus(400);
	                    return response;
	                }


	                log.warn("[{}] - Registered user verification failed for user '{}'.", methodName, user.getUserName());
	                response.setMessage("Verification failed.");
	                response.setHttpStatus(400);
	                return response;
	            }
	        }

	    } catch (Exception e) {
	        log.error("[{}] - Exception occurred while processing forgot password request: {}", methodName, e.getMessage(), e);
	        response.setMessage("Error : " + e.getLocalizedMessage());
	        //response.setMessage("Internal server error");
	        response.setHttpStatus(500);
	        return response;
	    }
	}


}

package com.insuretech.auth.service;

import com.insuretech.auth.model.PasswordResetModel;
import com.insuretech.auth.model.ResponseModel;

public interface ForgotPasswordService {

	ResponseModel forgotPass(PasswordResetModel passwordResetModel);



}

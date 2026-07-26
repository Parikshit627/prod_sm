import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form@7.55.0';
import { toast } from 'sonner@2.0.3';
import { Mail, Phone, CreditCard, UserCircle, Lock, ArrowLeft, CheckCircle } from 'lucide-react';
import { apiService, ResetPasswordVerifyParams, ResetPasswordParams } from '../services/api-service';
import { Button } from '../components/ui/button';

interface VerifyFormData {
  userName: string;
  phoneNo: string;
  panNumber: string;
  userType: string;
}

interface PasswordFormData {
  password: string;
  confirmPassword: string;
}

const userTypeOptions = [
  { value: 'Admin', label: 'Admin' },
  { value: 'licensed-survey', label: 'Licensed Survey' },
  { value: 'back-office', label: 'Back Office' },
  { value: 'survey-management', label: 'Survey Management' },
  { value: 'Individual Surveyor', label: 'Individual Surveyor' },
];

export function ForgotPasswordPage() {
  console.log('[ForgotPasswordPage] Component rendered');

  const navigate = useNavigate();
  const [isUserVerified, setIsUserVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [verifiedData, setVerifiedData] = useState<VerifyFormData | null>(null);

  const {
    register: registerVerify,
    handleSubmit: handleSubmitVerify,
    formState: { errors: errorsVerify },
  } = useForm<VerifyFormData>({
    defaultValues: {
      userName: '',
      phoneNo: '',
      panNumber: '',
      userType: '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    watch,
    formState: { errors: errorsPassword },
  } = useForm<PasswordFormData>({
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const password = watch('password');

  const onVerifyUser = async (data: VerifyFormData) => {
    console.log('[ForgotPasswordPage] Verify form submitted:', data);
    setIsVerifying(true);

    try {
      const params: ResetPasswordVerifyParams = {
        userName: data.userName,
        phoneNo: Number(data.phoneNo),
        panNumber: data.panNumber,
        userType: data.userType,
      };

      console.log('[ForgotPasswordPage] Calling Reset_Password_Verify API');
      const response = await apiService.Reset_Password_Verify(params);
      console.log('[ForgotPasswordPage] Verification response:', response);

      if (response.message === 'User verified successfully. Proceed to set new password.') {
        console.log('[ForgotPasswordPage] User verified successfully');
        setIsUserVerified(true);
        setVerifiedData(data);
        toast.success('User verified successfully! Please set your new password.');
      } else {
        console.log('[ForgotPasswordPage] Verification failed');
        toast.error(response.message || 'Verification failed. Please check your details.');
      }
    } catch (error: any) {
      console.error('[ForgotPasswordPage] Verification error:', error);
      const errorMessage = error.response?.data?.message || 'Verification failed. Please check your details.';
      toast.error(errorMessage);
    } finally {
      setIsVerifying(false);
    }
  };

  const onResetPassword = async (data: PasswordFormData) => {
    console.log('[ForgotPasswordPage] Password reset form submitted');
    
    if (!verifiedData) {
      console.error('[ForgotPasswordPage] No verified data available');
      toast.error('Session expired. Please verify again.');
      setIsUserVerified(false);
      return;
    }

    setIsResetting(true);

    try {
      const params: ResetPasswordParams = {
        userName: verifiedData.userName,
        phoneNo: Number(verifiedData.phoneNo),
        panNumber: verifiedData.panNumber,
        userType: verifiedData.userType,
        newPassword: data.password,
      };

      console.log('[ForgotPasswordPage] Calling Reset_Password API');
      const response = await apiService.Reset_Password(params);
      console.log('[ForgotPasswordPage] Password reset response:', response);

      if (
        response.message === 'Password updated successfully for registered user.' ||
        response.httpStatus === 200
      ) {
        console.log('[ForgotPasswordPage] Password reset successful');
        toast.success('Password reset successfully! Redirecting to login...');
        
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        console.log('[ForgotPasswordPage] Password reset failed');
        toast.error(response.message || 'Password reset failed. Please try again.');
      }
    } catch (error: any) {
      console.error('[ForgotPasswordPage] Password reset error:', error);
      const errorMessage = error.response?.data?.message || 'Password reset failed. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsResetting(false);
    }
  };

  const handleBackToLogin = () => {
    console.log('[ForgotPasswordPage] Back to login clicked');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4 pb-24">
      <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden my-8">
        <div className="p-12">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={handleBackToLogin}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 mb-4"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Login
            </button>
            <h1 className="mb-2 dark:text-white">Reset Your Password</h1>
            <p className="text-gray-600 dark:text-gray-400">
              {!isUserVerified
                ? 'Enter your details to verify your account'
                : 'Create a new password for your account'}
            </p>
          </div>

          {/* Step 1: User Verification Form */}
          {!isUserVerified && (
            <form onSubmit={handleSubmitVerify(onVerifyUser)} className="space-y-6">
              {/* Email */}
              <div>
                <label htmlFor="userName" className="block mb-2 text-gray-700 dark:text-gray-300">
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  </div>
                  <input
                    id="userName"
                    type="email"
                    placeholder="Enter your email"
                    {...registerVerify('userName', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Please enter a valid email',
                      },
                    })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  />
                </div>
                {errorsVerify.userName && (
                  <p className="mt-1 text-red-500 dark:text-red-400">{errorsVerify.userName.message}</p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label htmlFor="phoneNo" className="block mb-2 text-gray-700 dark:text-gray-300">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  </div>
                  <input
                    id="phoneNo"
                    type="tel"
                    placeholder="Enter 10-digit phone number"
                    {...registerVerify('phoneNo', {
                      required: 'Phone number is required',
                      pattern: {
                        value: /^\d{10}$/,
                        message: 'Please enter a valid 10-digit phone number',
                      },
                    })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  />
                </div>
                {errorsVerify.phoneNo && (
                  <p className="mt-1 text-red-500 dark:text-red-400">{errorsVerify.phoneNo.message}</p>
                )}
              </div>

              {/* PAN Number */}
              <div>
                <label htmlFor="panNumber" className="block mb-2 text-gray-700 dark:text-gray-300">
                  PAN Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CreditCard className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  </div>
                  <input
                    id="panNumber"
                    type="text"
                    placeholder="e.g., ABCDE1234F"
                    {...registerVerify('panNumber', {
                      required: 'PAN number is required',
                      pattern: {
                        value: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
                        message: 'Please enter a valid PAN number (e.g., ABCDE1234F)',
                      },
                    })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 uppercase"
                    maxLength={10}
                  />
                </div>
                {errorsVerify.panNumber && (
                  <p className="mt-1 text-red-500 dark:text-red-400">{errorsVerify.panNumber.message}</p>
                )}
              </div>

              {/* User Type */}
              <div>
                <label htmlFor="userType" className="block mb-2 text-gray-700 dark:text-gray-300">
                  User Type <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                    <UserCircle className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  </div>
                  <select
                    id="userType"
                    {...registerVerify('userType', {
                      required: 'User type is required',
                    })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white appearance-none cursor-pointer"
                  >
                    <option value="">Select User Type</option>
                    {userTypeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                {errorsVerify.userType && (
                  <p className="mt-1 text-red-500 dark:text-red-400">{errorsVerify.userType.message}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isVerifying}
                className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white py-3 rounded-lg transition-colors"
              >
                {isVerifying ? 'Verifying...' : 'Verify User'}
              </Button>
            </form>
          )}

          {/* Step 2: Password Reset Form */}
          {isUserVerified && (
            <div>
              {/* Success Message */}
              <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-green-800 dark:text-green-200 mb-1">
                    User Verified Successfully!
                  </p>
                  <p className="text-green-700 dark:text-green-300">
                    Please create a new password for your account.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmitPassword(onResetPassword)} className="space-y-6">
                {/* New Password */}
                <div>
                  <label htmlFor="password" className="block mb-2 text-gray-700 dark:text-gray-300">
                    New Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    </div>
                    <input
                      id="password"
                      type="password"
                      placeholder="Enter new password"
                      {...registerPassword('password', {
                        required: 'Password is required',
                        minLength: {
                          value: 8,
                          message: 'Password must be at least 8 characters',
                        },
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
                    />
                  </div>
                  {errorsPassword.password && (
                    <p className="mt-1 text-red-500 dark:text-red-400">{errorsPassword.password.message}</p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label htmlFor="confirmPassword" className="block mb-2 text-gray-700 dark:text-gray-300">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    </div>
                    <input
                      id="confirmPassword"
                      type="password"
                      placeholder="Confirm new password"
                      {...registerPassword('confirmPassword', {
                        required: 'Confirm password is required',
                        validate: (value) => value === password || 'Passwords do not match',
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
                    />
                  </div>
                  {errorsPassword.confirmPassword && (
                    <p className="mt-1 text-red-500 dark:text-red-400">
                      {errorsPassword.confirmPassword.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isResetting}
                  className="w-full bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white py-3 rounded-lg transition-colors"
                >
                  {isResetting ? 'Resetting Password...' : 'Reset Password'}
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-4 px-6 shadow-lg">
        <p className="text-center text-gray-600 dark:text-gray-400">
          Technical Partner © 2025-2026 ACT Global India Pvt Ltd |{' '}
          <a
            href="mailto:hr@actglobalindia.com"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            hr@actglobalindia.com
          </a>{' '}
          |{' '}
          <a
            href="https://actglobalindia.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            www.actglobalindia.com
          </a>{' '}
          | All Rights Reserved
        </p>
      </footer>
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form@7.55.0';
import { toast } from 'sonner@2.0.3';
import { Car, HelpCircle, Settings, Users, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { apiService, LoginUserParams } from '../services/api-service';
import { Button } from '../components/ui/button';
import { useAppDispatch } from '../store/hooks';
import { accountService } from '../services/account-service';
import {
  setCompanyRegistrationLoading,
  setCompanyRegistrationError,
  setCompanyRegistrationData,
} from '../store/slices/companyRegistrationSlice';
import { setUserLoginInfo } from '../store/slices/userSlice';
interface LoginFormData {
  userName: string;
  userPassword: string;
  rememberMe: boolean;
}

export function LoginPage() {
  console.log('[LoginPage] Component rendered');
  
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
  register,
  handleSubmit,
  formState: { errors },
} = useForm<LoginFormData>({
  defaultValues: {
    userName: '',
    userPassword: '',
    rememberMe: false,
  },
});

  const onLogin = async (data: LoginFormData) => {
    console.log('[LoginPage] Login form submitted:', data);
    setIsLoading(true);

    try {
      const params: LoginUserParams = {
        userName: data.userName,
        userPassword: data.userPassword,
        rememberMe: data.rememberMe,
      };

      console.log('[LoginPage] Calling Login_User API');
      const response = await apiService.Login_User(params);
      console.log('[LoginPage] Login API response:', response);

      if (response.httpStatus === 'OK') {
        console.log('[LoginPage] Login successful, storing user data');

        //kishore start change
        // Convert API service value into Redux string[]
        const serviceList = Array.isArray(response.data.service)
        ? response.data.service
        : response.data.service
        ? response.data.service.split(',').map((item) => item.trim())
        : [];
        // Store login information in Redux
        dispatch(
          setUserLoginInfo({
            userName: response.data.userName,
            userPassword: '',
            token: '',
            professionalType: null,
            roleId: response.data.roleId,
            fullName: response.data.fullName,
            photoDocId: null,
            email: null,
            usedCredit: Number(response.data.usedCredit) || 0,
            assignedCredit: Number(response.data.assignedCredit) || 0,
            companyGenId: response.data.companyGenId,
            logouuid: response.data.logouuid || '',
            signUUID: response.data.signUUID || '',
            signName: response.data.signName || '',
            insurenceGenId: null,
            regAbbreviation: response.data.regAbbreviation || '',
            service: serviceList,
            regCode: response.data.regCode || '',
            accessLogin: true,
          })
        );
        console.log('[LoginPage] Redux login information updated:',response.data);
        //kishore end change 26-11-2026     
        // Store user data in localStorage
        localStorage.setItem('userName', response.data.userName);
        localStorage.setItem('fullName', response.data.fullName);
        localStorage.setItem('logoUUID', response.data.logouuid);
        localStorage.setItem('signUUID', response.data.signUUID || '');
        localStorage.setItem('signName', response.data.signName || '');
        localStorage.setItem('companyGenId', response.data.companyGenId);
        localStorage.setItem('creditUsed', response.data.usedCredit);
        localStorage.setItem('creditAssigned', response.data.assignedCredit);
        localStorage.setItem('service', response.data.service);
        localStorage.setItem('regCode', response.data.regCode);
        localStorage.setItem('regAbbreviation', response.data.regAbbreviation);
        localStorage.setItem('roleId', response.data.roleId);

        // Set role based on roleId
        if (response.data.roleId === '001') {
          localStorage.setItem('role', 'Admin');
        } else if (response.data.roleId === '002') {
          localStorage.setItem('role', 'Survey Management');
        }

        console.log('[LoginPage] User data stored, showing success toast');
        toast.success('Login Successful');
        console.log('[LOGIN SIGNATURE DEBUG]', {
  logoUUID: response.data.logouuid,
  signUUID: response.data.signUUID,
  signName: response.data.signName,
});


        console.log('[LoginPage] Navigating to dashboard');
        navigate('/dashboard');
      } else {
        console.log('[LoginPage] Login failed - invalid credentials');
        toast.error('Login failed. Please try again.');
      }
    } catch (error) {
      console.error('[LoginPage] Login API error:', error);
      toast.error('An error occurred during login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    console.log('[LoginPage] Forgot password clicked');
    navigate('/forgot-password');
  };

  const handleRegisterCompany = () => {
    console.log('[LoginPage] Register company clicked');
    navigate('/register-company');
  };

  const handleRegisterIndividual = () => {
    console.log('[LoginPage] Register individual clicked');
    // TODO: Navigate to individual registration page
    toast.info('Individual registration feature coming soon');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4 pb-24">
      <div className="w-full max-w-6xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden my-8">
        <div className="grid md:grid-cols-2 gap-0">
          {/* Left Panel - Citizen Corner */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 dark:from-blue-700 dark:to-blue-900 p-12 text-white flex flex-col justify-center">
            <div className="mb-8">
              <h1 className="mb-4">Citizen Corner</h1>
              <p className="opacity-90">
                Access resources, submit inquiries, and explore services to support our community.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => toast.info('Status feature coming soon')}
                className="bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-200 rounded-xl p-6 flex flex-col items-center justify-center gap-3 border border-white/20"
              >
                <Car className="w-8 h-8" />
                <span>Status</span>
              </button>

              <button
                onClick={() => toast.info('Inquiries feature coming soon')}
                className="bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-200 rounded-xl p-6 flex flex-col items-center justify-center gap-3 border border-white/20"
              >
                <HelpCircle className="w-8 h-8" />
                <span>Inquiries</span>
              </button>

              <button
                onClick={() => toast.info('Services feature coming soon')}
                className="bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-200 rounded-xl p-6 flex flex-col items-center justify-center gap-3 border border-white/20"
              >
                <Settings className="w-8 h-8" />
                <span>Services</span>
              </button>

              <button
                onClick={() => toast.info('Community feature coming soon')}
                className="bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-200 rounded-xl p-6 flex flex-col items-center justify-center gap-3 border border-white/20"
              >
                <Users className="w-8 h-8" />
                <span>Community</span>
              </button>
            </div>
          </div>

          {/* Right Panel - Login Form */}
          <div className="p-12 flex flex-col justify-center">
            <div className="mb-8">
              <h2 className="mb-2 dark:text-white">Welcome Back</h2>
              <p className="text-gray-600 dark:text-gray-400">Please login to your account</p>
            </div>

            <form onSubmit={handleSubmit(onLogin)} className="space-y-6">
              {/* Email Input */}
              <div>
                <label htmlFor="userName" className="block mb-2 text-gray-700 dark:text-gray-300">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  </div>
                  <input
                    id="userName"
                    type="text"
                    placeholder="Enter your email"
                    {...register('userName', { required: 'Email is required' })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  />
                </div>
                {errors.userName && (
                  <p className="mt-1 text-red-500 dark:text-red-400">{errors.userName.message}</p>
                )}
              </div>

              {/* Password Input */}
              <div>
                <label htmlFor="userPassword" className="block mb-2 text-gray-700 dark:text-gray-300">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  </div>
                  <input
                    id="userPassword"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    {...register('userPassword', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters',
                      },
                    })}
                    className="w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.userPassword && (
                  <p className="mt-1 text-red-500 dark:text-red-400">{errors.userPassword.message}</p>
                )}
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register('rememberMe')}
                    className="w-4 h-4 text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 dark:bg-gray-700"
                  />
                  <span className="text-gray-700 dark:text-gray-300">Remember Me</span>
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white py-3 rounded-lg transition-colors"
              >
                {isLoading ? 'Logging in...' : 'Login'}
              </Button>

              {/* Register Links */}
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-center text-gray-600 dark:text-gray-400 mb-3">Not a member?</p>
                <div className="flex flex-col sm:flex-row gap-2 justify-center items-center">
                  <button
                    type="button"
                    onClick={handleRegisterCompany}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline"
                  >
                    Register New Company
                  </button>
                  <span className="hidden sm:inline text-gray-400 dark:text-gray-600">|</span>
                  <button
                    type="button"
                    onClick={handleRegisterIndividual}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline"
                  >
                    Register Individual Surveyor
                  </button>
                </div>
              </div>
            </form>
          </div>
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
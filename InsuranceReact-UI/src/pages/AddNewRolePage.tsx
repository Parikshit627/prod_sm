/**
 * Add New Role Page
 * Allows users to add a new role/user for the company
 */

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form@7.55.0';
import { ArrowLeft, User, Mail, Phone, Lock, Eye, EyeOff, Upload, Calendar } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { INDIAN_STATES } from '../data/india-states-districts';
import { userSettingsService, SaveAnotherRegistrationRequest } from '../services/user-settings-service';
import { API_BASE_URL } from '../api-constants/baseUrls';
import { apiService } from '../services/api-service';
import { surveyWizardService } from '../services/survey-wizard-service';

console.log('[AddNewRolePage] Component file loaded');

interface BranchOption {
  branchGenId: string;
  branchName: string;
}

interface FormData extends Omit<SaveAnotherRegistrationRequest, 'companyRegGenId' | 'registrationBy'> {}

export function AddNewRolePage() {
  console.log('[AddNewRolePage] Component rendering');

  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get user data from localStorage
  const userName = localStorage.getItem('userName') || '';
  const fullName = localStorage.getItem('fullName') || '';
  const companyGenId = localStorage.getItem('companyGenId') || '';

  console.log('[AddNewRolePage] User data:', { userName, fullName, companyGenId });

  // Form state
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    defaultValues: {
      fullName: '',
      emailId: '',
      phoneNo: '',
      gender: '',
      password: '',
      confirmPassword: '',
      termsAccepted: true,
      professionalType: '',
      panNumber: '',
      aadharNumber: '',
      state: '',
      district: '',
      pinCode: '',
      location: '',
      branchIdList: [],
      signUUID: '',
      signName: '',
      licenseNumber: '',
      licenseValidity: '',
      landMark: '',
      ifscCode: '',
      accountNumber: '',
      bankName: '',
      workinCity: '',
    },
  });

  // Watch form values
  const watchPassword = watch('password');
  const watchConfirmPassword = watch('confirmPassword');
  const watchState = watch('state');
  const watchProfessionalType = watch('professionalType');

  // Component state
  const [hidePassword, setHidePassword] = useState(true);
  const [hideConfirmPassword, setHideConfirmPassword] = useState(true);
  const [fileName, setFileName] = useState<string>('');
  const [districts, setDistricts] = useState<string[]>([]);
  const [branchList, setBranchList] = useState<BranchOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState<string>('');
  const [phoneError, setPhoneError] = useState<string>('');

  console.log('[AddNewRolePage] State:', {
    watchState,
    watchProfessionalType,
    districtsCount: districts.length,
    branchListCount: branchList.length,
  });

  // Load branch list on component mount
  useEffect(() => {
    console.log('[AddNewRolePage] useEffect: Loading branch list for companyGenId:', companyGenId);
    if (companyGenId) {
      loadBranchList();
    }
  }, [companyGenId]);

  // Update districts when state changes
  useEffect(() => {
    console.log('[AddNewRolePage] useEffect: State changed to:', watchState);
    if (watchState) {
      const selectedState = INDIAN_STATES.find((s) => s.code === watchState);
      if (selectedState) {
        console.log('[AddNewRolePage] Setting districts for state:', selectedState.name, selectedState.districts);
        setDistricts(selectedState.districts);
        setValue('district', ''); // Reset district when state changes
      }
    } else {
      setDistricts([]);
    }
  }, [watchState, setValue]);

  // Load branch list
  const loadBranchList = async () => {
    console.log('[AddNewRolePage] loadBranchList called');
    try {
      const response = await apiService.Get_Branch_Details({
        companyGenId,
        branchName: '',
      });
      console.log('[AddNewRolePage] Branch list response:', response);

      if (response.httpStatus === 'OK' && response.data) {
        const branches = response.data.map((item: any) => ({
          branchGenId: item.branchGenId,
          branchName: item.branchName,
        }));
        console.log('[AddNewRolePage] Branches loaded:', branches);
        setBranchList(branches);
      } else if (response.httpStatus === 'NO_CONTENT') {
        console.log('[AddNewRolePage] No branches found');
        toast.error('No Branch registered for this company. Please register a branch.');
      }
    } catch (error) {
      console.error('[AddNewRolePage] Error loading branches:', error);
      toast.error('Failed to load branch list');
    }
  };

  // Check email duplicacy
  const checkEmailDuplicacy = async (email: string) => {
    console.log('[AddNewRolePage] checkEmailDuplicacy called:', email);
    if (!email || !email.includes('@') || !email.includes('.')) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/registration/findDuplicateByEmail?emailId=${encodeURIComponent(email)}`
      );
      const data = await response.json();
      console.log('[AddNewRolePage] Email duplicacy check response:', data);

      if (data.httpStatus === 'CONFLICT' || data.message === 'Data found') {
        setEmailError('Email already registered');
      } else {
        setEmailError('');
      }
    } catch (error) {
      console.error('[AddNewRolePage] Error checking email:', error);
      setEmailError('');
    }
  };

  // Check phone duplicacy
  const checkPhoneDuplicacy = async (phone: string) => {
    console.log('[AddNewRolePage] checkPhoneDuplicacy called:', phone);
    if (!phone || phone.length !== 10) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/registration/findDuplicateByPhone?phoneNo=${phone}`
      );
      const data = await response.json();
      console.log('[AddNewRolePage] Phone duplicacy check response:', data);

      if (data.message === 'Data found') {
        setPhoneError('Phone number already registered');
      } else {
        setPhoneError('');
      }
    } catch (error) {
      console.error('[AddNewRolePage] Error checking phone:', error);
      setPhoneError('');
    }
  };

  // Handle file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('[AddNewRolePage] handleFileUpload called');
    const file = event.target.files?.[0];
    if (!file) {
      console.log('[AddNewRolePage] No file selected');
      return;
    }

    const allowedExtensions = ['pdf', 'jpeg', 'jpg', 'png'];
    const fileExtension = file.name.split('.').pop()?.toLowerCase();

    if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
      console.log('[AddNewRolePage] Invalid file extension:', fileExtension);
      toast.error('Please upload PDF, JPEG, JPG, or PNG file');
      return;
    }

    const maxSize = 52428800; // 50MB
    if (file.size > maxSize) {
      console.log('[AddNewRolePage] File too large:', file.size);
      toast.error(`File size must be under ${maxSize / (1024 * 1024)} MB`);
      return;
    }

    console.log('[AddNewRolePage] File valid, uploading:', file.name);
    setFileName(file.name);

    try {
      // Convert File to Blob for alfrescoDmsInsert method
      const blob = new Blob([file], { type: file.type });
      console.log('[AddNewRolePage] File converted to Blob, uploading to DMS...');
      
      const response = await surveyWizardService.alfrescoDmsInsert(blob);
      console.log('[AddNewRolePage] File upload response:', response);

      if (response.uuid || response.docUUID) {
        setValue('signUUID', response.uuid || response.docUUID || '');
        setValue('signName', response.docName || file.name);
        console.log('[AddNewRolePage] Signature UUID saved:', response.uuid || response.docUUID);
        console.log('[AddNewRolePage] Signature Name saved:', response.docName || file.name);
        toast.success('Signature uploaded successfully');
      }
    } catch (error) {
      console.error('[AddNewRolePage] Error uploading file:', error);
      toast.error('Failed to upload signature');
    }
  };

  // Handle form submission
  const onSubmit = async (data: FormData) => {
    console.log('[AddNewRolePage] onSubmit called');
    console.log('[AddNewRolePage] Form data:', data);

    // Validate passwords match
    if (data.password !== data.confirmPassword) {
      console.log('[AddNewRolePage] Passwords do not match');
      toast.error('Passwords do not match');
      return;
    }

    // Check for email/phone errors
    if (emailError || phoneError) {
      console.log('[AddNewRolePage] Email or phone error exists');
      toast.error('Please fix validation errors before submitting');
      return;
    }

    setLoading(true);
    console.log('[AddNewRolePage] Setting loading state to true');

    try {
      // Prepare request payload
      let branchIdList = data.branchIdList;

      // Convert single branch to array for non-Surveyor roles
      if (data.professionalType !== 'Surveyor' && branchIdList && !Array.isArray(branchIdList)) {
        branchIdList = [branchIdList as any];
      }

      const requestPayload: SaveAnotherRegistrationRequest = {
        companyRegGenId: companyGenId,
        registrationBy: userName,
        fullName: data.fullName,
        emailId: data.emailId,
        phoneNo: data.phoneNo,
        gender: data.gender,
        password: data.password,
        confirmPassword: data.confirmPassword,
        termsAccepted: data.termsAccepted,
        professionalType: data.professionalType,
        panNumber: data.panNumber,
        aadharNumber: data.aadharNumber,
        state: data.state,
        district: data.district,
        pinCode: data.pinCode,
        location: data.location,
        branchIdList: branchIdList as string[],
        signUUID: data.signUUID,
        signName: data.signName,
        licenseNumber: data.licenseNumber,
        licenseValidity: data.licenseValidity,
        landMark: data.landMark,
        ifscCode: data.ifscCode,
        accountNumber: data.accountNumber,
        bankName: data.bankName,
        workinCity: data.workinCity,
      };

      console.log('[AddNewRolePage] Submitting payload:', requestPayload);

      const response = await userSettingsService.saveAnotherRegistration(requestPayload);
      console.log('[AddNewRolePage] Registration response:', response);

      if (response.httpStatus === 'OK') {
        toast.success('Registration Successful! User created with ID: ' + (response.data?.userId || 'N/A'));
        reset();
        setFileName('');

        // Navigate back after a short delay
        setTimeout(() => {
          navigate('/user-profile');
        }, 2000);
      } else {
        toast.error('Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('[AddNewRolePage] Error during registration:', error);
      toast.error('An error occurred during registration');
    } finally {
      setLoading(false);
      console.log('[AddNewRolePage] Setting loading state to false');
    }
  };

  // Handle form reset
  const handleReset = () => {
    console.log('[AddNewRolePage] handleReset called');
    reset();
    setFileName('');
    setEmailError('');
    setPhoneError('');
    setDistricts([]);
  };

  // Password match indicator
  const passwordsMatch =
    watchPassword && watchConfirmPassword && watchPassword === watchConfirmPassword;
  const showPasswordMessage = watchConfirmPassword && watchConfirmPassword.length > 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      {console.log('[AddNewRolePage] Rendering JSX')}
      
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={() => navigate('/user-profile')}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl text-gray-900 dark:text-white">Add User</h1>
            <p className="text-gray-600 dark:text-gray-400">Add New Role For: {fullName}</p>
          </div>
        </div>
      </div>

      {/* Form Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Row 1: Email, Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Email */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Controller
                    name="emailId"
                    control={control}
                    rules={{
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email format',
                      },
                    }}
                    render={({ field }) => (
                      <input
                        {...field}
                        type="email"
                        placeholder="Enter Email"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        onBlur={(e) => {
                          field.onBlur();
                          checkEmailDuplicacy(e.target.value);
                        }}
                      />
                    )}
                  />
                </div>
                {errors.emailId && (
                  <p className="mt-1 text-sm text-red-500">{errors.emailId.message}</p>
                )}
                {emailError && <p className="mt-1 text-sm text-red-500">{emailError}</p>}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Controller
                    name="phoneNo"
                    control={control}
                    rules={{
                      required: 'Phone number is required',
                      pattern: {
                        value: /^[0-9]{10}$/,
                        message: 'Valid 10-digit number required',
                      },
                    }}
                    render={({ field }) => (
                      <input
                        {...field}
                        type="tel"
                        placeholder="Enter phone number"
                        maxLength={10}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        onBlur={(e) => {
                          field.onBlur();
                          checkPhoneDuplicacy(e.target.value);
                        }}
                      />
                    )}
                  />
                </div>
                {errors.phoneNo && (
                  <p className="mt-1 text-sm text-red-500">{errors.phoneNo.message}</p>
                )}
                {phoneError && <p className="mt-1 text-sm text-red-500">{phoneError}</p>}
              </div>
            </div>

            {/* Row 2: Gender, Role, Branch */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Gender */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Gender <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="gender"
                  control={control}
                  rules={{ required: 'Gender is required' }}
                  render={({ field }) => (
                    <select
                      {...field}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  )}
                />
                {errors.gender && (
                  <p className="mt-1 text-sm text-red-500">{errors.gender.message}</p>
                )}
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Role <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="professionalType"
                  control={control}
                  rules={{ required: 'Role is required' }}
                  render={({ field }) => (
                    <select
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        setValue('branchIdList', []); // Reset branch when role changes
                      }}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select Role</option>
                      <option value="Initiator">Initiator</option>
                      <option value="Back-Office">Back Office</option>
                      <option value="Surveyor">Surveyor</option>
                      <option value="Reporting-User">Reporting User</option>
                    </select>
                  )}
                />
                {errors.professionalType && (
                  <p className="mt-1 text-sm text-red-500">{errors.professionalType.message}</p>
                )}
              </div>

              {/* Branch */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Branch <span className="text-red-500">*</span>
                </label>
                {watchProfessionalType === 'Surveyor' ? (
                  <Controller
                    name="branchIdList"
                    control={control}
                    rules={{ required: 'Branch is required' }}
                    render={({ field }) => (
                      <select
                        multiple
                        {...field}
                        value={field.value as string[]}
                        onChange={(e) => {
                          const selectedOptions = Array.from(
                            e.target.selectedOptions,
                            (option) => option.value
                          );
                          field.onChange(selectedOptions);
                        }}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        size={4}
                      >
                        {branchList.map((branch) => (
                          <option key={branch.branchGenId} value={branch.branchGenId}>
                            {branch.branchName}
                          </option>
                        ))}
                      </select>
                    )}
                  />
                ) : (
                  <Controller
                    name="branchIdList"
                    control={control}
                    rules={{ required: 'Branch is required' }}
                    render={({ field }) => (
                      <select
                        {...field}
                        value={(field.value as string[])?.[0] || ''}
                        onChange={(e) => field.onChange([e.target.value])}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select Branch</option>
                        {branchList.map((branch) => (
                          <option key={branch.branchGenId} value={branch.branchGenId}>
                            {branch.branchName}
                          </option>
                        ))}
                      </select>
                    )}
                  />
                )}
                {errors.branchIdList && (
                  <p className="mt-1 text-sm text-red-500">Branch is required</p>
                )}
              </div>
            </div>

            {/* Row 3: Full Name, PAN, Aadhar, License Number */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {/* Full Name */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Controller
                    name="fullName"
                    control={control}
                    rules={{
                      required: 'Full name is required',
                      minLength: { value: 3, message: 'Minimum 3 characters required' },
                    }}
                    render={({ field }) => (
                      <input
                        {...field}
                        type="text"
                        placeholder="Enter full name"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1 text-sm text-red-500">{errors.fullName.message}</p>
                )}
              </div>

              {/* PAN Number */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  PAN Number <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="panNumber"
                  control={control}
                  rules={{
                    required: 'PAN number is required',
                    minLength: { value: 9, message: 'Minimum 9 characters required' },
                  }}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      placeholder="Enter PAN Number"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
                {errors.panNumber && (
                  <p className="mt-1 text-sm text-red-500">{errors.panNumber.message}</p>
                )}
              </div>

              {/* Aadhar Number */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Aadhar Number <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="aadharNumber"
                  control={control}
                  rules={{
                    required: 'Aadhar number is required',
                    minLength: { value: 12, message: 'Minimum 12 characters required' },
                  }}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      placeholder="Enter Aadhar Number"
                      maxLength={12}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
                {errors.aadharNumber && (
                  <p className="mt-1 text-sm text-red-500">{errors.aadharNumber.message}</p>
                )}
              </div>

              {/* License Number */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  License Number
                </label>
                <Controller
                  name="licenseNumber"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      placeholder="Enter License Number"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
              </div>
            </div>

            {/* Row 4: License Validity, State, District */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* License Validity */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  License Validity
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Controller
                    name="licenseValidity"
                    control={control}
                    render={({ field }) => (
                      <input
                        {...field}
                        type="date"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
              </div>

              {/* State */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  State <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="state"
                  control={control}
                  rules={{ required: 'State is required' }}
                  render={({ field }) => (
                    <select
                      {...field}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select State</option>
                      {INDIAN_STATES.map((state) => (
                        <option key={state.code} value={state.code}>
                          {state.name}
                        </option>
                      ))}
                    </select>
                  )}
                />
                {errors.state && <p className="mt-1 text-sm text-red-500">{errors.state.message}</p>}
              </div>

              {/* District */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  District <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="district"
                  control={control}
                  rules={{ required: 'District is required' }}
                  render={({ field }) => (
                    <select
                      {...field}
                      disabled={!watchState}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">Select District</option>
                      {districts.map((district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      ))}
                    </select>
                  )}
                />
                {errors.district && (
                  <p className="mt-1 text-sm text-red-500">{errors.district.message}</p>
                )}
              </div>
            </div>

            {/* Row 5: Pincode, Landmark, Location */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Pincode */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Pincode <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="pinCode"
                  control={control}
                  rules={{ required: 'Pincode is required' }}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      placeholder="Pincode"
                      maxLength={6}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
                {errors.pinCode && (
                  <p className="mt-1 text-sm text-red-500">{errors.pinCode.message}</p>
                )}
              </div>

              {/* Landmark */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">Landmark</label>
                <Controller
                  name="landMark"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      placeholder="Nearest Landmark"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Location <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="location"
                  control={control}
                  rules={{ required: 'Location is required' }}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      placeholder="Location"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
                {errors.location && (
                  <p className="mt-1 text-sm text-red-500">{errors.location.message}</p>
                )}
              </div>
            </div>

            {/* Row 6: Working City, Bank Name, IFSC Code */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Working City */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Working City
                </label>
                <Controller
                  name="workinCity"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      placeholder="Preferred Working City"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
              </div>

              {/* Bank Name */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">Bank Name</label>
                <Controller
                  name="bankName"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      placeholder="Enter Bank Name"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
              </div>

              {/* IFSC Code */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">IFSC Code</label>
                <Controller
                  name="ifscCode"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      placeholder="Enter IFSC Code"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
              </div>
            </div>

            {/* Row 7: Account Number, Password, Confirm Password */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Account Number */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Account Number
                </label>
                <Controller
                  name="accountNumber"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      placeholder="Enter Account Number"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Controller
                    name="password"
                    control={control}
                    rules={{
                      required: 'Password is required',
                      minLength: { value: 6, message: 'Minimum 6 characters required' },
                    }}
                    render={({ field }) => (
                      <input
                        {...field}
                        type={hidePassword ? 'password' : 'text'}
                        placeholder="Create password"
                        className="w-full pl-10 pr-12 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setHidePassword(!hidePassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {hidePassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Controller
                    name="confirmPassword"
                    control={control}
                    rules={{ required: 'Confirm password is required' }}
                    render={({ field }) => (
                      <input
                        {...field}
                        type={hideConfirmPassword ? 'password' : 'text'}
                        placeholder="Confirm password"
                        className="w-full pl-10 pr-12 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setHideConfirmPassword(!hideConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {hideConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-500">{errors.confirmPassword.message}</p>
                )}
                {showPasswordMessage && (
                  <p
                    className={`mt-1 text-sm ${
                      passwordsMatch ? 'text-green-500' : 'text-red-500'
                    }`}
                  >
                    {passwordsMatch ? '✅ Passwords match' : '❌ Passwords do not match'}
                  </p>
                )}
              </div>
            </div>

            {/* File Upload */}
            <div className="mb-6">
              <div className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
                  📁 Upload Signature
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    Choose File
                  </button>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {fileName || 'No file selected'}
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpeg,.jpg,.png"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Supported formats: PDF, JPEG, JPG, PNG
                </p>
              </div>
            </div>

            {/* Terms and Conditions */}
            <div className="mb-6">
              <Controller
                name="termsAccepted"
                control={control}
                rules={{ required: 'You must accept the terms' }}
                render={({ field }) => (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={field.onChange}
                      className="w-4 h-4 text-blue-500 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      I accept all terms and conditions <span className="text-red-500">*</span>
                    </span>
                  </label>
                )}
              />
              {errors.termsAccepted && (
                <p className="mt-1 text-sm text-red-500">{errors.termsAccepted.message}</p>
              )}
            </div>

            {/* Buttons */}
            <div className="flex gap-4 justify-end">
              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Submitting...' : 'Signup'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

console.log('[AddNewRolePage] Component file loaded and exported');
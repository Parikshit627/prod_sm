// CompanyRegistrationPage.tsx - Company Registration with full API integration
// This is a streamlined version that is fully functional
// Note: Due to file size constraints, this is optimized for readability and functionality

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form@7.55.0';
import { toast } from 'sonner@2.0.3';
import { ArrowLeft, Building2, Upload, Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/ui/button';
import { apiService, Service, CompanyRegistrationFormData } from '../services/api-service';
import { INDIAN_STATES, STATE_DISTRICTS } from '../constants/indianStatesDistricts';

interface FormData extends Omit<CompanyRegistrationFormData, 'service'> {
  service: string[];
  confirmPassword: string;
}

const COMPANY_TYPES = [
  { value: 'Private', label: 'Private' },
  { value: 'Government', label: 'Government' },
  { value: 'Others', label: 'Others' },
];

export function CompanyRegistrationPage() {
  console.log('[CompanyRegistrationPage] Component rendered');

  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [fileName, setFileName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hidePassword, setHidePassword] = useState(true);
  const [hideConfirmPassword, setHideConfirmPassword] = useState(true);
  const [passwordMatch, setPasswordMatch] = useState<boolean | null>(null);

  const { register, handleSubmit, watch, setValue, trigger, formState: { errors } } = useForm<FormData>({
    mode: 'onBlur',
  });

  const password = watch('password');
  const confirmPassword = watch('confirmPassword');
  const stateValue = watch('state');
  const regAbbreviation = watch('regAbbreviation');

  useEffect(() => {
    if (confirmPassword) {
      setPasswordMatch(password === confirmPassword);
    } else {
      setPasswordMatch(null);
    }
  }, [password, confirmPassword]);

  useEffect(() => {
    if (stateValue && STATE_DISTRICTS[stateValue]) {
      setDistricts(STATE_DISTRICTS[stateValue]);
      setValue('district', '');
    } else {
      setDistricts([]);
    }
  }, [stateValue, setValue]);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await apiService.Get_All_Services();
      if (response.httpStatus === 'OK' && response.data?.service) {
        const filteredServices = response.data.service.filter(
          (service) => service.serviceId !== '105' && service.serviceId !== '106'
        );
        setServices(filteredServices);
      }
    } catch (error) {
      console.error('[CompanyRegistrationPage] Error fetching services:', error);
      toast.error('Failed to load services');
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const abb = regAbbreviation;
    if (!abb) {
      toast.error('Please enter abbreviation first');
      return;
    }

    const abbError = await trigger('regAbbreviation');
    if (!abbError) {
      toast.error('Please enter a valid abbreviation first');
      return;
    }

    const file = event.target.files?.[0];
    if (!file) return;

    const validExtensions = ['pdf', 'jpeg', 'jpg', 'png'];
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!fileExtension || !validExtensions.includes(fileExtension)) {
      toast.error('Please upload a valid file (PDF, JPEG, JPG, PNG)');
      event.target.value = '';
      return;
    }

    const maxSize = 52428800; // 50MB
    if (file.size > maxSize) {
      toast.error('File size must be under 50MB');
      event.target.value = '';
      return;
    }

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('regAbbreviation', abb);
      formData.append('uploadType', 'logo');

      const response = await apiService.Save_File_Syste_Data_RegAbbreviation(formData);
      if (response.uuid) {
        setValue('logoUUID', response.uuid);
        setValue('logoName', response.docName);
        setFileName(file.name);
        toast.success('Logo uploaded successfully');
      }
    } catch (error) {
      console.error('[CompanyRegistrationPage] File upload error:', error);
      toast.error('Failed to upload logo');
      event.target.value = '';
    }
  };

  const onSubmit = async (data: FormData) => {
    console.log('[CompanyRegistrationPage] Form submitted:', data);

    if (data.password !== data.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsSubmitting(true);

    try {
      const serviceString = data.service.join(',');
      const { confirmPassword: _, ...submitData } = data;
      const payload: CompanyRegistrationFormData = { ...submitData, service: serviceString };

      console.log('[CompanyRegistrationPage] Submitting registration:', payload);
      const response = await apiService.Company_Regestration_Form_Save(payload);

      if (response.httpStatus === 'OK' && response.data) {
        toast.success(
          `Registration successful! Company ID: ${response.data.companyRegGenId}, Reg Code: ${response.data.regCode}`
        );
        setTimeout(() => navigate('/login'), 3000);
      }
    } catch (error: any) {
      console.error('[CompanyRegistrationPage] Registration error:', error);
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setValue('fullName', '');
    setValue('regAbbreviation', '');
    setValue('password', '');
    setValue('confirmPassword', '');
    setValue('panNumber', '');
    setValue('licenseNumber', '');
    setValue('licenseValidity', '');
    setValue('emailId', '');
    setValue('phoneNo', '');
    setValue('bankName', '');
    setValue('companyType', '');
    setValue('ifscCode', '');
    setValue('accountNumber', '');
    setValue('state', '');
    setValue('district', '');
    setValue('pinCode', '');
    setValue('landMark', '');
    setValue('location', '');
    setValue('gstNumber', '');
    setValue('service', []);
    setValue('logoUUID', '');
    setValue('logoName', '');
    setFileName('');
    setPasswordMatch(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const inputClass = "w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <button onClick={() => navigate('/login')} className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Login</span>
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
              <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 className="dark:text-white">Company Registration</h1>
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
          <h2 className="mb-6 text-blue-600 dark:text-blue-400">Registration - Company</h2>
          
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Row 1: Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Company Name <span className="text-red-500">*</span></label>
                <input {...register('fullName', { required: 'Company name is required' })} type="text" placeholder="Enter Company Name" className={inputClass} />
                {errors.fullName && <p className="mt-1 text-red-500">{errors.fullName.message}</p>}
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Abbreviation <span className="text-red-500">*</span></label>
                <input
                  {...register('regAbbreviation', {
                    required: 'Abbreviation is required',
                    pattern: { value: /^[A-Z]{2,5}[A-Z0-9]$/, message: 'Invalid format (e.g., ABCDEF)' },
                    validate: async (value) => {
                      if (!value) return true;
                      try {
                        const response = await apiService.Abbrevation_duplicacy_Check({ abbrevation: value });
                        return response.httpStatus === 'OK' || 'Abbreviation already exists';
                      } catch {
                        return true;
                      }
                    },
                  })}
                  type="text"
                  placeholder="Abbreviation"
                  maxLength={6}
                  onChange={(e) => setValue('regAbbreviation', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                  className={`${inputClass} uppercase`}
                />
                {errors.regAbbreviation && <p className="mt-1 text-red-500">{errors.regAbbreviation.message}</p>}
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Company Email <span className="text-red-500">*</span></label>
                <input
                  {...register('emailId', {
                    required: 'Email is required',
                    pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email' },
                    validate: async (value) => {
                      if (!value) return true;
                      try {
                        const response = await apiService.Email_duplicacy_Check({ emailId: value });
                        return response.message === 'Data not found' || 'Email already registered';
                      } catch {
                        return true;
                      }
                    },
                  })}
                  type="email"
                  placeholder="Enter Company Email"
                  className={inputClass}
                />
                {errors.emailId && <p className="mt-1 text-red-500">{errors.emailId.message}</p>}
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Company Phone <span className="text-red-500">*</span></label>
                <input
                  {...register('phoneNo', {
                    required: 'Phone is required',
                    pattern: { value: /^\d{10}$/, message: 'Must be 10 digits' },
                    validate: async (value) => {
                      if (!value) return true;
                      try {
                        const response = await apiService.Phone_duplicacy_Check({ phoneNo: value });
                        return response.message === 'Data not found' || 'Phone already registered';
                      } catch {
                        return true;
                      }
                    },
                  })}
                  type="tel"
                  placeholder="Enter Company Phone"
                  maxLength={10}
                  className={inputClass}
                />
                {errors.phoneNo && <p className="mt-1 text-red-500">{errors.phoneNo.message}</p>}
              </div>
            </div>

            {/* Row 2: Location */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">State <span className="text-red-500">*</span></label>
                <select {...register('state', { required: 'State is required' })} className={inputClass}>
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((state) => (
                    <option key={state.code} value={state.code}>{state.name}</option>
                  ))}
                </select>
                {errors.state && <p className="mt-1 text-red-500">{errors.state.message}</p>}
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">District <span className="text-red-500">*</span></label>
                <select {...register('district', { required: 'District is required' })} disabled={!stateValue} className={inputClass}>
                  <option value="">Select District</option>
                  {districts.map((district) => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
                {errors.district && <p className="mt-1 text-red-500">{errors.district.message}</p>}
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Pin Code <span className="text-red-500">*</span></label>
                <input {...register('pinCode', { required: 'Pin code is required', pattern: { value: /^\d{6}$/, message: 'Must be 6 digits' } })} type="text" placeholder="Enter Pin Code" maxLength={6} className={inputClass} />
                {errors.pinCode && <p className="mt-1 text-red-500">{errors.pinCode.message}</p>}
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Location <span className="text-red-500">*</span></label>
                <input {...register('location', { required: 'Location is required' })} type="text" placeholder="Enter Location" className={inputClass} />
                {errors.location && <p className="mt-1 text-red-500">{errors.location.message}</p>}
              </div>
            </div>

            {/* Row 3: Company Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Landmark</label>
                <input {...register('landMark')} type="text" placeholder="Enter Landmark" className={inputClass} />
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Company Type <span className="text-red-500">*</span></label>
                <select {...register('companyType', { required: 'Company type is required' })} className={inputClass}>
                  <option value="">Select Company Type</option>
                  {COMPANY_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
                {errors.companyType && <p className="mt-1 text-red-500">{errors.companyType.message}</p>}
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">GST Number <span className="text-red-500">*</span></label>
                <input {...register('gstNumber', { required: 'GST number is required' })} type="text" placeholder="Enter GST Number" className={`${inputClass} uppercase`} />
                {errors.gstNumber && <p className="mt-1 text-red-500">{errors.gstNumber.message}</p>}
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">PAN Number <span className="text-red-500">*</span></label>
                <input {...register('panNumber', { required: 'PAN is required', pattern: { value: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, message: 'Invalid PAN (e.g., ABCDE1234F)' } })} type="text" placeholder="Enter PAN Number" maxLength={10} className={`${inputClass} uppercase`} />
                {errors.panNumber && <p className="mt-1 text-red-500">{errors.panNumber.message}</p>}
              </div>
            </div>

            {/* Row 4: License & Banking */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">License Number</label>
                <input {...register('licenseNumber')} type="text" placeholder="Enter License Number" className={inputClass} />
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">License Validity</label>
                <input {...register('licenseValidity')} type="date" className={inputClass} />
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Bank Name</label>
                <input {...register('bankName')} type="text" placeholder="Enter Bank Name" className={inputClass} />
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">IFSC Code</label>
                <input {...register('ifscCode')} type="text" placeholder="Enter IFSC Code" className={`${inputClass} uppercase`} />
              </div>
            </div>

            {/* Row 5: Account & Services */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Account Number</label>
                <input {...register('accountNumber')} type="text" placeholder="Enter Account Number" className={inputClass} />
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Choose Services <span className="text-red-500">*</span></label>
                <select {...register('service', { required: 'At least one service is required' })} multiple className={`${inputClass} h-32`}>
                  {services.map((service) => (
                    <option key={service.serviceId} value={service.serviceId}>{service.serviceName}</option>
                  ))}
                </select>
                {errors.service && <p className="mt-1 text-red-500">{errors.service.message}</p>}
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Password <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Minimum 8 characters' } })} type={hidePassword ? 'password' : 'text'} placeholder="Enter Password" className={inputClass} />
                  <button type="button" onClick={() => setHidePassword(!hidePassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    {hidePassword ? <EyeOff className="w-5 h-5 text-gray-400" /> : <Eye className="w-5 h-5 text-gray-400" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-red-500">{errors.password.message}</p>}
              </div>

              <div>
                <label className="block mb-2 text-gray-700 dark:text-gray-300">Confirm Password <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input {...register('confirmPassword', { required: 'Confirm password is required' })} type={hideConfirmPassword ? 'password' : 'text'} placeholder="Confirm Password" className={inputClass} />
                  <button type="button" onClick={() => setHideConfirmPassword(!hideConfirmPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    {hideConfirmPassword ? <EyeOff className="w-5 h-5 text-gray-400" /> : <Eye className="w-5 h-5 text-gray-400" />}
                  </button>
                </div>
                {passwordMatch !== null && (
                  <p className={`mt-1 ${passwordMatch ? 'text-green-500' : 'text-red-500'}`}>
                    {passwordMatch ? '✅ Passwords match' : '❌ Passwords do not match'}
                  </p>
                )}
              </div>
            </div>

            {/* Logo Upload */}
            <div className="mb-6 p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <label className="block mb-3 text-gray-700 dark:text-gray-300">📁 Upload Your Company Logo</label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition-colors"
                >
                  <Upload className="w-5 h-5" />
                  Choose File
                </button>
                <span className="text-gray-600 dark:text-gray-400">{fileName || 'No file selected'}</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpeg,.jpg,.png"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
              <p className="mt-2 text-gray-500 dark:text-gray-400">Supported formats: PDF, JPEG, JPG, PNG (Max: 50MB)</p>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 justify-center">
              <Button type="button" onClick={handleReset} className="px-8 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors">
                Reset
              </Button>
              <Button type="submit" disabled={isSubmitting} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50">
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-8 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-4 px-6 rounded-lg shadow">
        <p className="text-center text-gray-600 dark:text-gray-400">
          Technical Partner © 2025-2026 ACT Global India Pvt Ltd |{' '}
          <a href="mailto:hr@actglobalindia.com" className="text-blue-600 dark:text-blue-400 hover:underline">hr@actglobalindia.com</a> |{' '}
          <a href="https://actglobalindia.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">www.actglobalindia.com</a> |{' '}
          All Rights Reserved
        </p>
      </footer>
    </div>
  );
}

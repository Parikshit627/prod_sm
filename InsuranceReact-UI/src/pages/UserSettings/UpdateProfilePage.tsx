import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form@7.55.0';
import { ArrowLeft, User, Save, RotateCcw, AlertCircle } from 'lucide-react';
import { userSettingsService } from '../../services';
import type { 
  GetRegistrationDetailsResponse,
  CompanyRegisteredData,
  RegisteredData,
  UpdateRegistrationDetailsRequest 
} from '../../services';

export function UpdateProfilePage() {
  console.log('[UpdateProfilePage] Component rendered');
  
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedLink = searchParams.get('selected');
  
  console.log('[UpdateProfilePage] Selected link from query params:', selectedLink);
  
  const [isCompanyProfile, setIsCompanyProfile] = useState(false);
  const [isOthersProfile, setIsOthersProfile] = useState(false);
  const [registeredData, setRegisteredData] = useState<CompanyRegisteredData | RegisteredData | null>(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // React Hook Form
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  
  // Get user data from localStorage
  const userName = localStorage.getItem('userName') || '';
  const companyGenId = localStorage.getItem('companyGenId') || '';
  
  useEffect(() => {
    console.log('[UpdateProfilePage] useEffect - Determining profile type');
    
    if (selectedLink === 'Update Company Profile') {
      console.log('[UpdateProfilePage] Profile type: Company Profile');
      setIsCompanyProfile(true);
      setIsOthersProfile(false);
    } else if (selectedLink === 'Update Your Profile') {
      console.log('[UpdateProfilePage] Profile type: Individual Profile');
      setIsCompanyProfile(false);
      setIsOthersProfile(true);
    }
  }, [selectedLink]);
  
  useEffect(() => {
    if (!isCompanyProfile && !isOthersProfile) {
      console.log('[UpdateProfilePage] Profile type not yet determined, skipping API call');
      return;
    }
    
    fetchRegistrationDetails();
  }, [isCompanyProfile, isOthersProfile]);
  
  const fetchRegistrationDetails = async () => {
    console.log('[UpdateProfilePage] fetchRegistrationDetails called');
    console.log('[UpdateProfilePage] Fetching with userName:', userName, 'companyGenId:', companyGenId);
    
    setIsLoading(true);
    
    try {
      const response = await userSettingsService.getRegistrationDetails({
        userName,
        companyRegGenId: companyGenId
      });
      
      console.log('[UpdateProfilePage] ✅ Registration details fetched:', response);
      
      if (response.httpStatus === 'OK') {
        if (isCompanyProfile && response.data.companyRegistered) {
          const companyData = response.data.companyRegistered;
          console.log('[UpdateProfilePage] Company registered data:', companyData);
          console.log('[UpdateProfilePage] Company updateCount:', companyData.updateCount);
          
          setRegisteredData(companyData);
          
          // Check if data is editable (updateCount 0-4 = editable, >4 = locked)
          if (companyData.updateCount === null || (companyData.updateCount >= 0 && companyData.updateCount <= 4)) {
            console.log('[UpdateProfilePage] Data is EDITABLE (updateCount <= 4)');
            setIsDataLoaded(false);
          } else {
            console.log('[UpdateProfilePage] Data is LOCKED (updateCount > 4)');
            setIsDataLoaded(true);
            setSuccessMessage('Your details have been updated. If you still face any issues, please contact the admin');
          }
        } else if (isOthersProfile && response.data.registered) {
          const registeredUserData = response.data.registered;
          console.log('[UpdateProfilePage] Individual registered data:', registeredUserData);
          console.log('[UpdateProfilePage] Individual updateCount:', registeredUserData.updateCount);
          
          setRegisteredData(registeredUserData);
          
          // Check if data is editable
          if (registeredUserData.updateCount === null || (registeredUserData.updateCount >= 0 && registeredUserData.updateCount <= 4)) {
            console.log('[UpdateProfilePage] Data is EDITABLE (updateCount <= 4)');
            setIsDataLoaded(false);
          } else {
            console.log('[UpdateProfilePage] Data is LOCKED (updateCount > 4)');
            setIsDataLoaded(true);
            setSuccessMessage('Your details have been updated. If you still face any issues, please contact the admin');
          }
        }
      }
    } catch (error) {
      console.error('[UpdateProfilePage] ❌ Error fetching registration details:', error);
      alert('Failed to fetch registration details. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleBackToSettings = () => {
    console.log('[UpdateProfilePage] Back button clicked - navigating to /Setting');
    navigate('/Setting');
  };
  
  const handleResetForm = () => {
    console.log('[UpdateProfilePage] Reset button clicked');
    reset();
    console.log('[UpdateProfilePage] Form reset complete');
  };
  
  const onSubmit = async (data: any) => {
    console.log('[UpdateProfilePage] Form submit triggered');
    console.log('[UpdateProfilePage] Form data:', data);
    
    if (isDataLoaded) {
      console.log('[UpdateProfilePage] Data is locked, submit blocked');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Build the update request payload
      const updatePayload: UpdateRegistrationDetailsRequest = {
        fullName: registeredData?.fullName || '',
        phoneNo: data.phoneNo || registeredData?.phoneNo || '',
        emailId: data.emailId || registeredData?.emailId || '',
        panNumber: registeredData?.panNumber || '',
        aadharNumber: (registeredData as RegisteredData)?.aadharNumber || '',
        licenseNumber: data.licenseNumber || registeredData?.licenseNumber || '',
        licenseValidity: data.licenseValidity || registeredData?.licenseValidity || '',
        bankName: data.bankName || registeredData?.bankName || '',
        ifscCode: data.ifscCode || registeredData?.ifscCode || '',
        accountNumber: data.accountNumber || registeredData?.accountNumber || '',
        gstNumber: registeredData?.gstNumber || '',
        state: registeredData?.state || '',
        district: registeredData?.district || '',
        pinCode: registeredData?.pinCode || '',
        landMark: registeredData?.landMark || '',
        location: registeredData?.location || '',
        companyRegGenId: companyGenId,
        userName: userName,
        updateFor: selectedLink || ''
      };
      
      console.log('[UpdateProfilePage] Update payload prepared:', updatePayload);
      
      const response = await userSettingsService.updateRegistrationDetails(updatePayload);
      
      console.log('[UpdateProfilePage] ✅ Update response:', response);
      
      if (response.status === 'OK') {
        console.log('[UpdateProfilePage] Update successful, showing alert');
        alert('Registration details updated successfully!');
        window.location.reload();
      } else {
        console.log('[UpdateProfilePage] Update completed with non-OK status');
        alert('Submitted successfully.');
        window.location.reload();
      }
    } catch (error) {
      console.error('[UpdateProfilePage] ❌ Error updating registration details:', error);
      alert('An error occurred while submitting. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (isLoading) {
    return (
      <div className="pt-14 min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading profile data...</p>
        </div>
      </div>
    );
  }
  
  if (!registeredData) {
    return (
      <div className="pt-14 min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Failed to load profile data</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="pt-14 min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={handleBackToSettings}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="Back to Settings"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
          <User className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedLink}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {isDataLoaded ? 'View your profile details' : 'Update your profile details'}
            </p>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">{selectedLink}</h2>
          
          {/* Success Message */}
          {successMessage && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-green-700 dark:text-green-400">{successMessage}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Company Profile Form */}
            {isCompanyProfile && (
              <>
                {/* Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Legal Name
                    </label>
                    <input
                      type="text"
                      value={registeredData.fullName || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      PAN Number
                    </label>
                    <input
                      type="text"
                      value={registeredData.panNumber || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      License Number
                    </label>
                    <input
                      type="text"
                      defaultValue={registeredData.licenseNumber || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('licenseNumber')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                </div>
                
                {/* Row 2 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      License Validity
                    </label>
                    <input
                      type="date"
                      defaultValue={registeredData.licenseValidity || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('licenseValidity')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      defaultValue={registeredData.phoneNo || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('phoneNo')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email ID
                    </label>
                    <input
                      type="email"
                      defaultValue={registeredData.emailId || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('emailId')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                </div>
                
                {/* Row 3 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      defaultValue={registeredData.bankName || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('bankName')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      defaultValue={registeredData.ifscCode || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('ifscCode')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Account Number
                    </label>
                    <input
                      type="text"
                      defaultValue={registeredData.accountNumber || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('accountNumber')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                </div>
                
                {/* Row 4 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      State
                    </label>
                    <input
                      type="text"
                      value={registeredData.state || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      District
                    </label>
                    <input
                      type="text"
                      value={registeredData.district || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      PinCode
                    </label>
                    <input
                      type="text"
                      value={registeredData.pinCode || ''}
                      readOnly
                      disabled
                      maxLength={6}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 5 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nearest Landmark
                    </label>
                    <input
                      type="text"
                      value={registeredData.landMark || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Location
                    </label>
                    <input
                      type="text"
                      value={registeredData.location || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      GST Number
                    </label>
                    <input
                      type="text"
                      value={registeredData.gstNumber || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
              </>
            )}
            
            {/* Individual Profile Form */}
            {isOthersProfile && (
              <>
                {/* Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Legal Name
                    </label>
                    <input
                      type="text"
                      value={registeredData.fullName || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      PAN Number
                    </label>
                    <input
                      type="text"
                      value={registeredData.panNumber || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Aadhar Number
                    </label>
                    <input
                      type="text"
                      value={(registeredData as RegisteredData).aadharNumber || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 2 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      License Number
                    </label>
                    <input
                      type="text"
                      defaultValue={registeredData.licenseNumber || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('licenseNumber')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      License Validity
                    </label>
                    <input
                      type="date"
                      defaultValue={registeredData.licenseValidity || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('licenseValidity')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      defaultValue={registeredData.phoneNo || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('phoneNo')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                </div>
                
                {/* Row 3 */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email ID
                    </label>
                    <input
                      type="email"
                      defaultValue={registeredData.emailId || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('emailId')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      defaultValue={registeredData.bankName || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('bankName')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      defaultValue={registeredData.ifscCode || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('ifscCode')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Account Number
                    </label>
                    <input
                      type="text"
                      defaultValue={registeredData.accountNumber || ''}
                      readOnly={isDataLoaded}
                      disabled={isDataLoaded}
                      {...register('accountNumber')}
                      className={`w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg ${
                        isDataLoaded 
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    />
                  </div>
                </div>
                
                {/* Row 4 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      State
                    </label>
                    <input
                      type="text"
                      value={registeredData.state || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      District
                    </label>
                    <input
                      type="text"
                      value={registeredData.district || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      PinCode
                    </label>
                    <input
                      type="text"
                      value={registeredData.pinCode || ''}
                      readOnly
                      disabled
                      maxLength={6}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 5 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nearest Landmark
                    </label>
                    <input
                      type="text"
                      value={registeredData.landMark || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Location
                    </label>
                    <input
                      type="text"
                      value={registeredData.location || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      GST Number
                    </label>
                    <input
                      type="text"
                      value={registeredData.gstNumber || ''}
                      readOnly
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
              </>
            )}
            
            {/* Button Container */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={handleResetForm}
                disabled={isDataLoaded}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg transition-colors ${
                  isDataLoaded 
                    ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed' 
                    : 'bg-gray-500 hover:bg-gray-600 text-white'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              
              <button
                type="submit"
                disabled={isDataLoaded || isSubmitting}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg transition-colors ${
                  isDataLoaded || isSubmitting
                    ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                <Save className="w-4 h-4" />
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

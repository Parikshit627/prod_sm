import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Building2, 
  User, 
  CreditCard, 
  Mail, 
  Phone, 
  MapPin, 
  Tag, 
  Receipt, 
  BadgeCheck, 
  Calendar, 
  Building, 
  Code, 
  Wallet, 
  Map, 
  MapPinned, 
  Landmark,
  Edit
} from 'lucide-react';
import { userSettingsService, reportService } from '../../services';
import type { 
  CompanyRegisteredData,
  RegisteredData 
} from '../../services';

export function UserProfilePage() {
  console.log('[UserProfilePage] Component rendered');
  
  const navigate = useNavigate();
  
  const [registeredData, setRegisteredData] = useState<RegisteredData | null>(null);
  const [companyData, setCompanyData] = useState<CompanyRegisteredData | null>(null);
  const [logoImage, setLogoImage] = useState<string>(''); // Will be set later
  const [isLoading, setIsLoading] = useState(true);
  const [roleId, setRoleId] = useState<string[]>([]);
  const [imageLoadError, setImageLoadError] = useState(false);
  
  // Get user data from localStorage
  const userName = localStorage.getItem('userName') || '';
  const fullName = localStorage.getItem('fullName') || '';
  const companyGenId = localStorage.getItem('companyGenId') || '';
  const role = localStorage.getItem('role') || '';
  const logoUUID = localStorage.getItem('logoUUID') || '';
  
  useEffect(() => {
    console.log('[UserProfilePage] Component mounted, initializing...');
    
    // Get roleId from localStorage and split by comma
    const storedRoleId = localStorage.getItem('roleId') || '';
    const roleIdArray = storedRoleId.split(',').map(id => id.trim());
    console.log('[UserProfilePage] Role IDs from localStorage:', roleIdArray);
    setRoleId(roleIdArray);
    
    // Fetch registration details
    fetchRegistrationDetails();
    
    // Fetch logo image if logoUUID exists
    if (logoUUID) {
      fetchLogoImage();
    } else {
      console.warn('[UserProfilePage] No logoUUID found in localStorage. Using default image.');
    }
  }, []);
  
  const fetchRegistrationDetails = async () => {
    console.log('[UserProfilePage] fetchRegistrationDetails called');
    console.log('[UserProfilePage] Fetching with userName:', userName, 'companyGenId:', companyGenId);
    
    setIsLoading(true);
    
    try {
      const response = await userSettingsService.getRegistrationDetails({
        userName,
        companyRegGenId: companyGenId
      });
      
      console.log('[UserProfilePage] ✅ Registration details fetched:', response);
      
      if (response.httpStatus === 'OK') {
        if (response.data.registered) {
          console.log('[UserProfilePage] Registered user data:', response.data.registered);
          setRegisteredData(response.data.registered);
        }
        
        if (response.data.companyRegistered) {
          console.log('[UserProfilePage] Company data:', response.data.companyRegistered);
          setCompanyData(response.data.companyRegistered);
        }
      }
    } catch (error) {
      console.error('[UserProfilePage] ❌ Error fetching registration details:', error);
      alert('Failed to fetch profile details. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const fetchLogoImage = async () => {
    console.log('[UserProfilePage] fetchLogoImage called with UUID:', logoUUID);
    
    try {
      const response = await reportService.getDocFromDms({ uuid: logoUUID });
      
      console.log('[UserProfilePage] ✅ Logo image fetched from DMS');
      
      if (response.data.base64Data) {
        const base64String = response.data.base64Data;
        console.log('[UserProfilePage] Base64 data length:', base64String.length);
        
        // Convert base64 to blob
        const blob = base64ToBlob(base64String, 'image/jpeg');
        
        // Convert blob to data URL
        const reader = new FileReader();
        reader.onload = () => {
          const imageUrl = reader.result as string;
          console.log('[UserProfilePage] Logo image converted to data URL');
          setLogoImage(imageUrl);
        };
        reader.readAsDataURL(blob);
      }
    } catch (error) {
      console.error('[UserProfilePage] ❌ Error fetching logo image:', error);
      setImageLoadError(true);
    }
  };
  
  // Helper function to convert base64 to Blob
  const base64ToBlob = (base64Data: string, contentType: string = 'application/octet-stream'): Blob => {
    try {
      console.log('[UserProfilePage] Converting base64 to Blob...');
      
      // Remove data URL prefix if present (e.g., "data:image/png;base64,")
      const base64Clean = base64Data.replace(/^data:[^;]+;base64,/, '');
      
      // Decode base64 string
      const byteCharacters = atob(base64Clean);
      const byteArray = new Uint8Array(byteCharacters.length);
      
      // Convert characters to byte values
      for (let i = 0; i < byteCharacters.length; i++) {
        byteArray[i] = byteCharacters.charCodeAt(i);
      }
      
      console.log('[UserProfilePage] ✅ Blob created successfully');
      // Create and return Blob
      return new Blob([byteArray], { type: contentType });
    } catch (error) {
      console.error('[UserProfilePage] ❌ Error converting base64 to Blob:', error);
      throw new Error('Invalid base64 string');
    }
  };
  
  const handleBackToDashboard = () => {
    console.log('[UserProfilePage] Back button clicked - navigating to dashboard');
    navigate('/dashboard');
  };
  
  const handleUpdateProfile = (profileType: string) => {
    console.log('[UserProfilePage] Update profile clicked:', profileType);
    console.log('[UserProfilePage] Navigating to /update_profile with query param:', profileType);
    navigate(`/update_profile?selected=${encodeURIComponent(profileType)}`);
  };
  
  const handleAddNewRole = () => {
    console.log('[UserProfilePage] Add New Role clicked');
    console.log('[UserProfilePage] Navigating to /add-new-role');
    navigate('/add-new-role');
  };
  
  if (isLoading) {
    return (
      <div className="pt-14 min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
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
            onClick={handleBackToDashboard}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
          
          {/* Profile Picture - only show if we have a valid image and no error */}
          {logoImage && !imageLoadError ? (
            <img 
              src={logoImage} 
              alt="Profile Picture" 
              className="w-12 h-12 rounded-full object-cover border-2 border-gray-300 dark:border-gray-600"
              onError={() => {
                console.log('[UserProfilePage] Image failed to load, hiding image');
                setImageLoadError(true);
              }}
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center border-2 border-gray-300 dark:border-gray-600">
              <User className="w-6 h-6 text-white" />
            </div>
          )}
          
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Your Profile</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">View and manage your profile information</p>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-[1800px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Company Details Card */}
          {companyData && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
              {/* Card Header */}
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Company Details</h2>
                </div>
                {roleId.includes('001') && (
                  <button
                    onClick={() => handleUpdateProfile('Update Company Profile')}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                )}
              </div>
              
              {/* Card Content */}
              <div className="p-6 space-y-6">
                {/* Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Building2 className="w-4 h-4 text-gray-500" />
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={companyData.fullName || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <CreditCard className="w-4 h-4 text-gray-500" />
                      PAN Number
                    </label>
                    <input
                      type="text"
                      value={companyData.panNumber || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Mail className="w-4 h-4 text-gray-500" />
                      Company Email
                    </label>
                    <input
                      type="email"
                      value={companyData.emailId || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 2 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Phone className="w-4 h-4 text-gray-500" />
                      Company Mobile Number
                    </label>
                    <input
                      type="text"
                      value={companyData.phoneNo || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      Pincode
                    </label>
                    <input
                      type="text"
                      value={companyData.pinCode || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Tag className="w-4 h-4 text-gray-500" />
                      Company Type
                    </label>
                    <input
                      type="text"
                      value={companyData.companyType || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 3 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Receipt className="w-4 h-4 text-gray-500" />
                      GST Number
                    </label>
                    <input
                      type="text"
                      value={companyData.gstNumber || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <BadgeCheck className="w-4 h-4 text-gray-500" />
                      License Number
                    </label>
                    <input
                      type="text"
                      value={companyData.licenseNumber || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      License Validity
                    </label>
                    <input
                      type="text"
                      value={companyData.licenseValidity || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 4 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Building className="w-4 h-4 text-gray-500" />
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={companyData.bankName || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Code className="w-4 h-4 text-gray-500" />
                      IFSC
                    </label>
                    <input
                      type="text"
                      value={companyData.ifscCode || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Wallet className="w-4 h-4 text-gray-500" />
                      Account Number
                    </label>
                    <input
                      type="text"
                      value={companyData.accountNumber || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 5 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Map className="w-4 h-4 text-gray-500" />
                      District
                    </label>
                    <input
                      type="text"
                      value={companyData.district || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <MapPinned className="w-4 h-4 text-gray-500" />
                      State
                    </label>
                    <input
                      type="text"
                      value={companyData.state || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      Location
                    </label>
                    <input
                      type="text"
                      value={companyData.location || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 6 - Full width */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Landmark className="w-4 h-4 text-gray-500" />
                    Nearest Landmark
                  </label>
                  <input
                    type="text"
                    value={companyData.landMark || ''}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          )}
          
          {/* Your Profile Card */}
          {registeredData && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
              {/* Card Header */}
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <User className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Your Profile: {role}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateProfile('Update Your Profile')}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  {roleId.includes('001') && (
                    <button
                      onClick={handleAddNewRole}
                      className="px-4 py-2 text-sm text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                    >
                      Add New Role
                    </button>
                  )}
                </div>
              </div>
              
              {/* Card Content */}
              <div className="p-6 space-y-6">
                {/* Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <User className="w-4 h-4 text-gray-500" />
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={registeredData.fullName || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <CreditCard className="w-4 h-4 text-gray-500" />
                      PAN Number
                    </label>
                    <input
                      type="text"
                      value={registeredData.panNumber || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Mail className="w-4 h-4 text-gray-500" />
                      Email
                    </label>
                    <input
                      type="email"
                      value={registeredData.emailId || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 2 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Phone className="w-4 h-4 text-gray-500" />
                      Mobile Number
                    </label>
                    <input
                      type="text"
                      value={registeredData.phoneNo || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      Pincode
                    </label>
                    <input
                      type="text"
                      value={registeredData.pinCode || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <BadgeCheck className="w-4 h-4 text-gray-500" />
                      Aadhaar Number
                    </label>
                    <input
                      type="text"
                      value={registeredData.aadharNumber || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 3 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Receipt className="w-4 h-4 text-gray-500" />
                      GST Number
                    </label>
                    <input
                      type="text"
                      value={registeredData.gstNumber || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <BadgeCheck className="w-4 h-4 text-gray-500" />
                      License Number
                    </label>
                    <input
                      type="text"
                      value={registeredData.licenseNumber || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      License Validity
                    </label>
                    <input
                      type="text"
                      value={registeredData.licenseValidity || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 4 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Building className="w-4 h-4 text-gray-500" />
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={registeredData.bankName || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Code className="w-4 h-4 text-gray-500" />
                      IFSC
                    </label>
                    <input
                      type="text"
                      value={registeredData.ifscCode || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Wallet className="w-4 h-4 text-gray-500" />
                      Account Number
                    </label>
                    <input
                      type="text"
                      value={registeredData.accountNumber || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 5 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Map className="w-4 h-4 text-gray-500" />
                      District
                    </label>
                    <input
                      type="text"
                      value={registeredData.district || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <MapPinned className="w-4 h-4 text-gray-500" />
                      State
                    </label>
                    <input
                      type="text"
                      value={registeredData.state || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Landmark className="w-4 h-4 text-gray-500" />
                      Nearest Landmark
                    </label>
                    <input
                      type="text"
                      value={registeredData.landMark || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                
                {/* Row 6 - Full width */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    Location
                  </label>
                  <input
                    type="text"
                    value={registeredData.location || ''}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  User, 
  Lock, 
  Bell, 
  Globe, 
  Eye, 
  Shield, 
  Database, 
  Mail,
  Plus,
  Settings,
  Car,
  Flame,
  Ship,
  Wrench,
  Layers
} from 'lucide-react';

export function UserSettingsPage() {
  console.log('[UserSettingsPage] Component rendered');
  
  const navigate = useNavigate();
  const [roleId, setRoleId] = useState<string[]>([]);
  
  // Initialize component
  useEffect(() => {
    console.log('[UserSettingsPage] Component mounted - initializing...');
    
    // Get roleId from localStorage
    const storedRoleId = localStorage.getItem('roleId') || '';
    const roleIdArray = storedRoleId.split(',').map(id => id.trim());
    console.log('[UserSettingsPage] Role IDs from localStorage:', roleIdArray);
    setRoleId(roleIdArray);
    
    // Clear selectedVehicleType from localStorage
    console.log('[UserSettingsPage] Clearing selectedVehicleType from localStorage');
    localStorage.removeItem('selectedVehicleType');
  }, []);
  
  const handleBackToDashboard = () => {
    console.log('[UserSettingsPage] Back button clicked - navigating to dashboard');
    navigate('/dashboard');
  };
  
  // Handle Master Data link clicks
  const onLinkClick = (link: string) => {
    console.log('[UserSettingsPage] Master Data link clicked:', link);
    console.log('[UserSettingsPage] Navigating to /master-data with query param:', link);
    navigate(`/master-data?selected=${encodeURIComponent(link)}`);
  };
  
  // Handle Account link clicks
  const onAccountClick = (link: string) => {
    console.log('[UserSettingsPage] Account link clicked:', link);
    console.log('[UserSettingsPage] Navigating to /update_profile with query param:', link);
    navigate(`/update_profile?selected=${encodeURIComponent(link)}`);
  };
  
  // Handle Private Vehicle click
  const onPrivateVehicle = () => {
    console.log('[UserSettingsPage] Private Vehicle button clicked');
    console.log('[UserSettingsPage] Setting selectedVehicleType to "Private Car" in localStorage');
    localStorage.setItem('selectedVehicleType', 'Private Car');
    console.log('[UserSettingsPage] Navigating to /private_car');
    navigate('/private_car');
  };
  
  // Handle Commercial Vehicle click
  const onCommercialVehicle = () => {
    console.log('[UserSettingsPage] Commercial Vehicle button clicked');
    console.log('[UserSettingsPage] Setting selectedVehicleType to "Commercial" in localStorage');
    localStorage.setItem('selectedVehicleType', 'Commercial');
    console.log('[UserSettingsPage] Navigating to /commercial_vechile');
    navigate('/commercial_vechile');
  };
  
  // Handle Two Wheeler click
  const onTwoWheelerVehicle = () => {
    console.log('[UserSettingsPage] Two-Wheeler button clicked');
    console.log('[UserSettingsPage] Setting selectedVehicleType to "Two-Wheeler" in localStorage');
    localStorage.setItem('selectedVehicleType', 'Two-Wheeler');
    console.log('[UserSettingsPage] Navigating to /two_wheeler');
    navigate('/two_wheeler');
  };
  
  // Handle Add Vehicle dialog
  const openAddVehicleDialog = () => {
    console.log('[UserSettingsPage] Add Vehicle button clicked');
    console.log('[UserSettingsPage] TODO: Open Add Vehicle dialog/modal');
    // TODO: Implement Add Vehicle dialog
    alert('Add Vehicle dialog - To be implemented');
  };
  
  // Handle User Management navigation
  const handleUserManagement = () => {
    console.log('[UserSettingsPage] User Management link clicked');
    console.log('[UserSettingsPage] Navigating to /User_Management');
    navigate('/User_Management');
  };
  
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
          <Settings className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage system settings and master data</p>
          </div>
        </div>
      </div>
      
      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Enter Master Details Box */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Plus className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">Enter Master Details</h3>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => onLinkClick('Add Insurer Data')}
                className="w-full text-left px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Add Insurer Data
              </button>
              <button
                onClick={() => onLinkClick('Add Under Writing Office')}
                className="w-full text-left px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Add Under Writing Office
              </button>
              <button
                onClick={() => onLinkClick('Add Claim Processing Office')}
                className="w-full text-left px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Add Claim Processing Office
              </button>
              <button
                onClick={() => onLinkClick('Add Workshop')}
                className="w-full text-left px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Add Workshop
              </button>
            </div>
          </div>
          
          {/* Account Details Box */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <Settings className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">Account Details</h3>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => onAccountClick('Update Company Profile')}
                className="w-full text-left px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Update Company Profile
              </button>
              <button
                onClick={() => onLinkClick('Add Branch')}
                className="w-full text-left px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Add Your Branch
              </button>
              <button
                onClick={() => onAccountClick('Update Your Profile')}
                className="w-full text-left px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Update Your Profile
              </button>
              {roleId.includes('001') && (
                <button
                  onClick={handleUserManagement}
                  className="w-full text-left px-4 py-3 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors font-medium"
                >
                  User Management
                </button>
              )}
            </div>
          </div>
          
          {/* Motor Details Box */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Car className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">Motor Details</h3>
            </div>
            <div className="space-y-3">
              <button
                onClick={onPrivateVehicle}
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-medium text-sm"
              >
                Private Vehicle
              </button>
              <button
                onClick={onCommercialVehicle}
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-medium text-sm"
              >
                Commercial Vehicle
              </button>
              <button
                onClick={onTwoWheelerVehicle}
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-medium text-sm"
              >
                Two-Wheeler
              </button>
              <button
                onClick={openAddVehicleDialog}
                className="w-full px-4 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium text-sm flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Vehicle
              </button>
            </div>
          </div>
          
          {/* Fire Setting Box */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                <Flame className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">Fire Setting</h3>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
              Fire survey settings coming soon...
            </p>
          </div>
          
          {/* Marine-Cargo Setting Box */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg">
                <Ship className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">Marine-Cargo Setting</h3>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
              Marine-Cargo survey settings coming soon...
            </p>
          </div>
          
          {/* Engineering Setting Box */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <Wrench className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">Engineering Setting</h3>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
              Engineering survey settings coming soon...
            </p>
          </div>
          
          {/* Miscellaneous Setting Box */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                <Layers className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">Miscellaneous Setting</h3>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
              Miscellaneous survey settings coming soon...
            </p>
          </div>
          
          {/* Others Setting Box */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <Database className="w-6 h-6 text-gray-600 dark:text-gray-400" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">Others Setting</h3>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
              Other settings coming soon...
            </p>
          </div>
          
        </div>
      </div>
    </div>
  );
}
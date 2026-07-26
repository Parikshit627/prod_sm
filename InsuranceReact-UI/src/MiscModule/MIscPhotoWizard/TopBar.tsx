import {
  Database,
  Save,
  Download,
  Upload,
  Eye,
  ChevronDown,
  ArrowLeft,
  Share2,
  Settings,
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import type { Department } from "./config/nomenclature";
// import surveyMasterLogo from "figma:asset/cf7f854e7159b6607dc2a0a99839ab9ad0041598.png";

interface TopBarProps {
  department: Department;
  onDepartmentChange: (department: Department) => void;
  onShare?: () => void;
  onSettings?: () => void;
  onUpload?: () => void;
  profileName?: string;
  profileSuffix?: string;
  isApiConnected?: boolean; // NEW: Indicates if SURVEYMASTER API is connected
}

// Department color configuration - matches SurveyDetailsModal
const DEPARTMENT_COLORS = {
  Motor: "from-[#2c0066] via-[#3d0088] to-[#4a00b8]",
  "Marine-Cargo": "from-[#004d7a] via-[#0066a1] to-[#007ac1]",
  Fire: "from-[#8b0000] via-[#b22222] to-[#dc143c]",
  Engineering: "from-[#cc5500] via-[#e67300] to-[#ff8c00]",
  Miscellaneous: "from-[#008080] via-[#20b2aa] to-[#48d1cc]",
  Others: "from-[#4b5563] via-[#6b7280] to-[#9ca3af]",
};

export function TopBar({
  department,
  onDepartmentChange,
  onShare,
  onSettings,
  onUpload,
  profileName,
  profileSuffix,
  isApiConnected,
}: TopBarProps) {
  const navigate = useNavigate();

  // Get current department gradient
  const currentGradient = useMemo(() => {
    return DEPARTMENT_COLORS[department] || DEPARTMENT_COLORS["Motor"];
  }, [department]);

  // Handle back navigation
  const handleBack = () => {
    console.log('[TopBar] Back button clicked - navigating to previous page');
    navigate(-1); // Go back to previous page
  };

  // TODO: Database Integration - Connect to real backend API
  const handleFetchDB = () => {
    // TODO: Replace with actual API call to fetch photos/documents
    // Example: const data = await fetchClaimData(claimId);
    alert(
      "Photos and documents fetched successfully from database for claim ID: SM0021/ATS/2025-26/00051"
    );
  };

  // TODO: Database Integration - Save current state to backend
  const handleSave = () => {
    // TODO: Implement save functionality to persist sheet data
    alert("Progress saved successfully!");
  };

  // TODO: Share Integration - Implement sharing functionality
  const handleShare = () => {
    // TODO: Add share via email/link functionality
    alert("Share functionality coming soon!");
  };

  return (
    <div
      className={`h-[46px] sm:h-[48px] md:h-[50px] bg-gradient-to-r ${currentGradient} flex items-center px-3 sm:px-4 md:px-5 gap-2.5 sm:gap-3 md:gap-3.5 lg:gap-4 shadow-lg flex-shrink-0 print:hidden transition-all duration-500`}
    >
      {/* Back Button */}
      <button
        className="flex items-center gap-1.5 sm:gap-2 bg-[#ffdf00] text-black px-3 py-1.5 sm:px-3 sm:py-1.5 md:px-3 md:py-1.5 rounded-md text-xs sm:text-sm shadow-md hover:bg-[#ffea5c] hover:shadow-lg hover:-translate-y-0.5 transition-all font-medium"
        title="Go Back"
        onClick={handleBack}
      >
        <ArrowLeft
          className="w-4 h-4 sm:w-[18px] sm:h-[18px]"
          strokeWidth={2.5}
        />
        <span className="hidden sm:inline">Back</span>
      </button>

      {/* App Title */}
      <div
        className="flex items-center gap-2 sm:gap-2.5 md:gap-3 text-white text-base sm:text-lg md:text-xl tracking-wider pl-1 sm:pl-1.5 font-extrabold"
        style={{ textShadow: "0 2px 4px rgba(0,0,0,0.4)" }}
      >
        {/* <img
          src={surveyMasterLogo}
          alt="SURVEYMASTER"
          className="h-8 sm:h-9 md:h-10"
        /> */}
        <span>PHOTO WIZARD</span>
      </div>

      {/* Department Display (Read-Only - Controlled by Survey Details) */}
      <div className="ml-4 sm:ml-5 md:ml-6">
        <div className="flex items-center justify-center bg-gradient-to-r from-amber-400 to-yellow-500 text-black px-3.5 py-1.5 sm:px-4 sm:py-1.5 rounded-md text-xs sm:text-sm shadow-md font-semibold min-w-[120px] sm:min-w-[140px] border-2 border-amber-600">
          <span>{department}</span>
        </div>
      </div>

      {/* Right Side Actions */}
      <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
        {/* Fetch from DB - Blinks when API is connected */}
        <div className="relative">
          {/* <button
            onClick={handleFetchDB}
            className={`flex items-center gap-1.5 sm:gap-2 bg-[#ffdf00] text-black px-3 py-1.5 sm:px-3 sm:py-1.5 rounded-md text-xs sm:text-sm shadow-md hover:bg-[#ffea5c] hover:shadow-lg hover:-translate-y-0.5 transition-all font-medium relative ${isApiConnected ? "animate-pulse-glow" : ""
              }`}
            title={
              isApiConnected
                ? "SURVEYMASTER Connected - Click to Fetch Photos & Documents (Batch: 10)"
                : "Fetch from Database"
            }
          >
            <Database
              className={`w-4 h-4 sm:w-[18px] sm:h-[18px] ${isApiConnected ? "animate-bounce-gentle" : ""
                }`}
              strokeWidth={2.5}
            />
            <span className="hidden sm:inline">Fetch DB</span>
          </button> */}

          {/* API Connected Indicator - Pulsing Badge */}
          {isApiConnected && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500 border-2 border-white"></span>
            </span>
          )}
        </div>

        {/* Profile Name & Suffix Display */}
        {profileName && (
          <div className="hidden md:flex flex-col text-white text-right bg-white/10 px-3.5 py-1.5 sm:px-4 sm:py-1.5 rounded backdrop-blur-sm border border-white/20">
            <div className="text-xs sm:text-sm font-bold leading-tight">
              {profileName}
            </div>
            {profileSuffix && (
              <div className="text-[9px] sm:text-[10px] text-white/80 leading-tight mt-0.5">
                {profileSuffix}
              </div>
            )}
          </div>
        )}

        {/* Settings Button - Gear Icon Only */}
        {onSettings && (
          <button
            onClick={onSettings}
            className="flex items-center justify-center bg-white/15 text-white w-9 h-9 rounded hover:bg-white/25 transition-all duration-300 backdrop-blur-sm group"
            title="Department Settings"
          >
            <Settings
              className="w-4 h-4 sm:w-[18px] sm:h-[18px] group-hover:rotate-90 transition-transform duration-300"
              strokeWidth={2.5}
            />
          </button>
        )}

        {/* Upload Button */}
        <button
          onClick={onUpload}
          className="flex items-center gap-1.5 bg-white/15 text-white px-3 py-1.5 rounded hover:bg-white/25 transition-all text-sm backdrop-blur-sm"
          title="Upload Photos/Documents"
        >
          <Upload className="w-4 h-4" />
          <span className="">Upload</span>
        </button>

        {/* Save Button */}
        {/* <button
          onClick={handleSave}
          className="flex items-center gap-1.5 bg-white/15 text-white px-3 py-1.5 rounded hover:bg-white/25 transition-all text-sm backdrop-blur-sm"
          title="Save Progress"
        >
          <Save className="w-4 h-4" />
          Save
        </button> */}

        {/* Share Button - Green */}
        {/* {onShare && (
          <button
            onClick={onShare}
            className="flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-3 py-1.5 sm:px-3.5 sm:py-1.5 md:px-4 md:py-1.5 rounded-md text-xs sm:text-sm shadow-md hover:from-green-700 hover:to-emerald-700 hover:shadow-lg hover:-translate-y-0.5 transition-all font-semibold border-2 border-green-700"
            title="Share Survey Sheets"
          >
            <Share2
              className="w-4 h-4 sm:w-[18px] sm:h-[18px]"
              strokeWidth={2.5}
            />
            <span>Share</span>
          </button>
        )} */}
      </div>
    </div>
  );
}

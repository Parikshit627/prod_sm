import { useState, useEffect, useCallback, useMemo } from "react";
import { X, FileText, Upload, Trash2, Eye, Save, User } from "lucide-react";
import type { Department } from "./config/nomenclature";

/**
 * Import dummy data from centralized location
 */
import {
  defaultSurveyDetails,
  defaultProfileData,
  surveyTypes,
} from "../../MISC_DUMMY_DATA/PhotoWizardDummyData";

interface SurveyDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  department?: Department;
  onDepartmentChange?: (department: Department) => void;
  onOpenSettings?: (department: Department) => void;
  currentSheetType?: "photos" | "documents";
  surveyDetails?: {
    entityType: "Individual" | "Company";
    surveyorName?: string;
    companyName?: string;
    department?: string;
    referenceNumber?: string;
    assetDetails?: string;
    vehicleNumber?: string;
  } | null;
  onSurveyDetailsChange?: (details: {
    entityType: "Individual" | "Company";
    surveyorName?: string;
    companyName?: string;
    department?: string;
    referenceNumber?: string;
    assetDetails?: string;
    vehicleNumber?: string;
  }) => void;
  onStampImageChange?: (stampImage: string | null) => void; // NEW: Callback for stamp image
}

interface ProfileData {
  type: "individual" | "company";
  name: string;
  mobile: string;
  suffix: string;
  photo: string | null;
}

interface SurveyData {
  department: Department;
  refNo: string;
  assetDetails: string;
  customSurveyType: string;
  stampImage: string | null;
}

// Department color configuration
const DEPARTMENT_COLORS = {
  Motor: {
    gradient: "from-[#2c0066] via-[#3d0088] to-[#4a00b8]",
    badge: "from-purple-600 to-indigo-700",
    text: "text-purple-900",
    bg: "bg-purple-50",
  },
  "Marine-Cargo": {
    gradient: "from-[#004d7a] via-[#0066a1] to-[#007ac1]",
    badge: "from-blue-600 to-cyan-700",
    text: "text-blue-900",
    bg: "bg-blue-50",
  },
  Fire: {
    gradient: "from-[#8b0000] via-[#b22222] to-[#dc143c]",
    badge: "from-red-600 to-orange-700",
    text: "text-red-900",
    bg: "bg-red-50",
  },
  Engineering: {
    gradient: "from-[#cc5500] via-[#e67300] to-[#ff8c00]",
    badge: "from-orange-600 to-amber-700",
    text: "text-orange-900",
    bg: "bg-orange-50",
  },
  Miscellaneous: {
    gradient: "from-[#008080] via-[#20b2aa] to-[#48d1cc]",
    badge: "from-teal-600 to-cyan-700",
    text: "text-teal-900",
    bg: "bg-teal-50",
  },
  "Misc. (Livestock)": {
    gradient: "from-[#1a4d2e] via-[#2d5f3f] to-[#3a7a4f]",
    badge: "from-green-700 to-emerald-800",
    text: "text-green-900",
    bg: "bg-green-50",
  },
  Others: {
    gradient: "from-[#4b5563] via-[#6b7280] to-[#9ca3af]",
    badge: "from-gray-600 to-slate-700",
    text: "text-gray-900",
    bg: "bg-gray-50",
  },
};

export function SurveyDetailsModal({
  isOpen,
  onClose,
  department = "Motor",
  onDepartmentChange,
  onOpenSettings,
  currentSheetType = "photos",
  surveyDetails,
  onSurveyDetailsChange,
  onStampImageChange,
}: SurveyDetailsModalProps) {
  // Profile State
  const [showProfileModal, setShowProfileModal] =
    useState(false);
  const [profileType, setProfileType] = useState<
    "individual" | "company"
  >("individual");
  const [profileName, setProfileName] = useState("");
  const [profileMobile, setProfileMobile] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<
    string | null
  >(null);
  const [customSuffix, setCustomSuffix] = useState(""); // NEW: Custom suffix input

  // Survey Form State
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department>(department);
  const [refNo, setRefNo] = useState(
    defaultSurveyDetails.referenceNumber,
  );
  const [assetDetails, setAssetDetails] =
    useState(defaultSurveyDetails.assetDetails);
  const [customSurveyType, setCustomSurveyType] =
    useState(defaultSurveyDetails.surveyType);
  const [stampImage, setStampImage] = useState<string | null>(
    defaultSurveyDetails.defaultStampImage,
  ); // Default stamp image
  const [showDepartmentDropdown, setShowDepartmentDropdown] =
    useState(false);
  const [showSurveyTypeDropdown, setShowSurveyTypeDropdown] =
    useState(false);

  const departments: Department[] = [
    "Motor",
    "Miscellaneous",
    "Misc. (Livestock)",
    "Marine-Cargo",
    "Engineering",
    "Fire",
    "Others",
  ];

  // Sync department from parent
  useEffect(() => {
    if (department && isOpen) {
      setSelectedDepartment(department);
    }
  }, [department, isOpen]);

  // Load data from localStorage
  useEffect(() => {
    if (isOpen) {
      const savedProfile = localStorage.getItem(
        "photoWizardProfile",
      );
      if (savedProfile) {
        try {
          const profile: ProfileData = JSON.parse(savedProfile);
          setProfileType(profile.type);
          setProfileName(profile.name);
          setProfileMobile(profile.mobile);
          setProfilePhoto(profile.photo);
          setCustomSuffix(profile.suffix || ""); // Load custom suffix
        } catch (error) {
          console.error("Error loading profile:", error);
        }
      }

      const savedSurvey = localStorage.getItem(
        "photoWizardSurvey",
      );
      if (savedSurvey) {
        try {
          const survey: SurveyData = JSON.parse(savedSurvey);
          setSelectedDepartment(survey.department);
          setRefNo(survey.refNo);
          setAssetDetails(survey.assetDetails);
          setCustomSurveyType(
            survey.customSurveyType || "Valuation",
          );
          // Use saved stamp or default stamp if none exists
          const finalStampImage =
            survey.stampImage ||
            "https://images.unsplash.com/photo-1587569298236-28ceab2d321e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400";
          setStampImage(finalStampImage);
          // Pass stamp image to parent on load
          if (onStampImageChange) {
            onStampImageChange(finalStampImage);
          }
        } catch (error) {
          console.error("Error loading survey:", error);
          // Set default stamp on error
          const defaultStamp =
            "https://images.unsplash.com/photo-1587569298236-28ceab2d321e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400";
          setStampImage(defaultStamp);
          if (onStampImageChange) {
            onStampImageChange(defaultStamp);
          }
        }
      } else {
        // No saved survey - use default stamp
        const defaultStamp =
          "https://images.unsplash.com/photo-1587569298236-28ceab2d321e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400";
        setStampImage(defaultStamp);
        if (onStampImageChange) {
          onStampImageChange(defaultStamp);
        }
      }
    }
  }, [isOpen, onStampImageChange]);

  // Memoized values
  const profileSuffix = useMemo(() => {
    // If custom suffix is provided, use it; otherwise use auto-generated
    if (customSuffix.trim()) {
      return customSuffix.trim();
    }
    return profileType === "individual"
      ? "Surveyor & Loss Assessor"
      : "Surveyors & Loss Assessors";
  }, [profileType, customSuffix]);

  const profileInitials = useMemo(() => {
    if (profileType === "individual") {
      const names = profileName.split(" ");
      if (names.length >= 2) {
        return (
          names[0].charAt(0) + names[1].charAt(0)
        ).toUpperCase();
      }
      return profileName.charAt(0).toUpperCase();
    } else {
      const words = profileName.split(" ");
      if (words.length >= 2) {
        return (
          words[0].charAt(0) + words[1].charAt(0)
        ).toUpperCase();
      }
      return profileName.substring(0, 2).toUpperCase();
    }
  }, [profileName, profileType]);

  const surveyTypeLabel = useMemo(() => {
    if (selectedDepartment === "Others") {
      return customSurveyType;
    }
    return `${selectedDepartment} Survey`;
  }, [selectedDepartment, customSurveyType]);

  const currentColors = useMemo(() => {
    return DEPARTMENT_COLORS[selectedDepartment];
  }, [selectedDepartment]);

  // Handlers
  const handleProfilePhotoChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (
        !file.type.match("image/jpeg") &&
        !file.type.match("image/png")
      ) {
        alert("Please select a JPEG or PNG image file.");
        return;
      }

      if (file.size > 500 * 1024) {
        alert("File size should be less than 500KB.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        setProfilePhoto(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    },
    [],
  );

  const handleStampChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.type.match("image/png")) {
        alert("Please select a PNG image file.");
        return;
      }

      if (file.size > 500 * 1024) {
        alert("File size should be less than 500KB.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const ratio = img.width / img.height;
          const targetRatio = 3 / 2;
          const tolerance = 0.15;

          if (Math.abs(ratio - targetRatio) > tolerance) {
            alert(
              "Warning: Image should have a 3:2 width:height ratio for best results.\nRecommended: 450x300 pixels",
            );
          }

          setStampImage(event.target?.result as string);
          if (onStampImageChange) {
            onStampImageChange(event.target?.result as string);
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    },
    [onStampImageChange],
  );

  const saveProfile = useCallback(() => {
    // Use dummy values if fields are empty
    const finalName =
      profileName.trim() ||
      (profileType === "individual"
        ? "Rajiv Chauhan"
        : "TASK Insurance");
    const finalMobile =
      profileMobile.trim() || "+91 8006003588";
    const finalSuffix =
      customSuffix.trim() ||
      (profileType === "individual"
        ? "Surveyor & Loss Assessor"
        : "Surveyors & Loss Assessors");

    const profileData: ProfileData = {
      type: profileType,
      name: finalName,
      mobile: finalMobile,
      suffix: finalSuffix,
      photo: profilePhoto,
    };

    localStorage.setItem(
      "photoWizardProfile",
      JSON.stringify(profileData),
    );
    setProfileName(finalName);
    setProfileMobile(finalMobile);
    setCustomSuffix(finalSuffix);
    setShowProfileModal(false);

    showToast("Profile saved successfully!", "success");
  }, [
    profileName,
    profileType,
    profileMobile,
    customSuffix,
    profilePhoto,
  ]);

  const saveSurveyDetails = useCallback(() => {
    const surveyData: SurveyData = {
      department: selectedDepartment,
      refNo,
      assetDetails,
      customSurveyType,
      stampImage,
    };

    localStorage.setItem(
      "photoWizardSurvey",
      JSON.stringify(surveyData),
    );

    // Update parent department if changed
    if (
      onDepartmentChange &&
      selectedDepartment !== department
    ) {
      onDepartmentChange(selectedDepartment);
    }

    // Pass stamp image to parent
    if (onStampImageChange) {
      onStampImageChange(stampImage);
    }

    // Update parent with complete survey details for letterhead
    if (onSurveyDetailsChange) {
      onSurveyDetailsChange({
        entityType:
          profileType === "individual"
            ? "Individual"
            : "Company",
        surveyorName:
          profileType === "individual"
            ? profileName
            : undefined,
        companyName:
          profileType === "company" ? profileName : undefined,
        department: selectedDepartment,
        referenceNumber: refNo,
        assetDetails: assetDetails,
        vehicleNumber: assetDetails, // Can be vehicle number or property address
      });
    }

    showToast("Survey details saved successfully!", "success");
    onClose();
  }, [
    selectedDepartment,
    refNo,
    assetDetails,
    customSurveyType,
    stampImage,
    profileType,
    profileName,
    onDepartmentChange,
    onSurveyDetailsChange,
    onStampImageChange,
    department,
    onClose,
  ]);

  const handleDepartmentChange = useCallback(
    (dept: Department) => {
      setSelectedDepartment(dept);
      setShowDepartmentDropdown(false);
    },
    [],
  );

  const handleLogout = useCallback(() => {
    if (
      confirm(
        "Are you sure you want to logout? Your profile data will be cleared.",
      )
    ) {
      localStorage.removeItem("photoWizardProfile");
      setProfileType("individual");
      setProfileName("Rajiv Chauhan");
      setProfileMobile("+91 98765 43210");
      setProfilePhoto(null);
      setShowProfileModal(false);
      showToast("Logged out successfully!", "info");
    }
  }, []);

  const showToast = (
    message: string,
    type: "success" | "error" | "info",
  ) => {
    const bgColor =
      type === "success"
        ? "from-green-600 to-emerald-600"
        : type === "error"
          ? "from-red-600 to-rose-600"
          : "from-blue-600 to-indigo-600";

    const notification = document.createElement("div");
    notification.className = `fixed top-20 right-4 bg-gradient-to-r ${bgColor} text-white px-6 py-3 rounded-lg shadow-2xl flex items-center gap-3 animate-slide-in z-[1002]`;
    notification.innerHTML = `
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
      </svg>
      <span class="font-semibold">${message}</span>
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 print:hidden transition-opacity backdrop-blur-sm z-[998]"
        onClick={onClose}
      />

      {/* Main Modal */}
      <div className="fixed inset-0 flex items-center justify-center p-4 print:hidden z-[999]">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[95vh] flex flex-col overflow-hidden border-2 border-slate-200 animate-modal-in">
          {/* Professional 3-Section Letterhead Preview Header - REDUCED HEIGHT */}
          <div
            className={`bg-gradient-to-r ${currentColors.gradient} text-white px-6 py-2 flex items-center justify-between border-b-4 border-white/30`}
          >
            {/* LEFT SECTION - Title */}
            <div>
              <h1 className="text-base font-bold">
                Survey Details
              </h1>
              <p className="text-[10px] opacity-90">
                Configure your photos & documents
              </p>
            </div>

            {/* RIGHT SECTION - Profile Button */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowProfileModal(true)}
                className="flex items-center gap-2 px-3 py-1 rounded-lg bg-white/15 border border-white/20 hover:bg-white/25 transition-all"
              >
                <div className="text-right">
                  <div className="text-[11px] font-medium">
                    {profileName}
                  </div>
                  <div className="text-[9px] opacity-80">
                    {profileType === "individual"
                      ? "Individual"
                      : "Company"}
                  </div>
                </div>
                <div className="w-7 h-7 rounded-full overflow-hidden border border-white bg-blue-100">
                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-full h-full flex items-center justify-center font-bold text-xs ${profileType === "individual"
                        ? "bg-gradient-to-br from-blue-500 to-blue-800 text-white"
                        : "bg-gradient-to-br from-green-600 to-green-800 text-white"
                        }`}
                    >
                      {profileInitials}
                    </div>
                  )}
                </div>
              </button>

              <button
                onClick={onClose}
                className="w-7 h-7 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-colors"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Form Content - TWO COLUMN LAYOUT + FULL WIDTH LETTERHEAD */}
          <div className="flex-1 overflow-hidden p-4 flex flex-col gap-4">
            {/* TOP ROW - TWO EQUAL HEIGHT COLUMNS */}
            <div className="flex gap-4 flex-1 min-h-0">
              {/* LEFT COLUMN - Department, Reference, Asset Details */}
              <div className="flex-1 space-y-4 overflow-y-auto pr-2">
                {/* Department Selection */}
                {/* <div className={`${currentColors.bg} rounded-xl p-4 border-2 border-${selectedDepartment === 'Motor' ? 'purple' : selectedDepartment === 'Marine-Cargo' ? 'blue' : selectedDepartment === 'Fire' ? 'red' : selectedDepartment === 'Engineering' ? 'orange' : selectedDepartment === 'Miscellaneous' ? 'teal' : 'gray'}-200 shadow-sm`}>
                  <label className={`block font-bold mb-3 ${currentColors.text} flex items-center gap-2 text-base`}>
                    <Building2 size={18} strokeWidth={2.5} />
                    Department Selection
                  </label>
                  <div className="relative">
                    <button
                      onClick={() => setShowDepartmentDropdown(!showDepartmentDropdown)}
                      className={`w-full flex items-center justify-between bg-white border-2 border-${selectedDepartment === 'Motor' ? 'purple' : selectedDepartment === 'Marine-Cargo' ? 'blue' : selectedDepartment === 'Fire' ? 'red' : selectedDepartment === 'Engineering' ? 'orange' : selectedDepartment === 'Miscellaneous' ? 'teal' : 'gray'}-300 rounded-lg px-4 py-2.5 font-semibold text-base hover:shadow-md transition-all`}
                    >
                      <span className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full bg-gradient-to-br ${currentColors.badge}`}></div>
                        {selectedDepartment}
                      </span>
                      <ChevronDown size={18} className={`transition-transform ${showDepartmentDropdown ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {showDepartmentDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border-2 border-slate-300 z-50 overflow-hidden">
                        {departments.map((dept) => (
                          <button
                            key={dept}
                            onClick={() => handleDepartmentChange(dept)}
                            className={`w-full px-4 py-2.5 text-left text-sm font-medium transition-all flex items-center gap-2 ${
                              selectedDepartment === dept
                                ? `bg-gradient-to-r ${DEPARTMENT_COLORS[dept].bg} ${DEPARTMENT_COLORS[dept].text} border-l-4 border-${dept === 'Motor' ? 'purple' : dept === 'Marine-Cargo' ? 'blue' : dept === 'Fire' ? 'red' : dept === 'Engineering' ? 'orange' : dept === 'Miscellaneous' ? 'teal' : dept === 'Misc. (Livestock)' ? 'green' : 'gray'}-500`
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <div className={`w-3 h-3 rounded-full bg-gradient-to-br ${DEPARTMENT_COLORS[dept].badge}`}></div>
                            {dept}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div> */}

                {/* Reference Number */}
                <div>
                  <label className="block font-bold mb-2 text-sm text-slate-700">
                    Reference Number{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={refNo}
                    onChange={(e) => setRefNo(e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm font-mono"
                    placeholder="SM0021/TASK/2025-26/00001"
                  />
                </div>

                {/* Asset Details */}
                <div>
                  <label className="block font-bold mb-2 text-sm text-slate-700">
                    Asset Details{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={assetDetails}
                    onChange={(e) =>
                      setAssetDetails(e.target.value)
                    }
                    className="w-full px-4 py-2.5 border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                    placeholder="Vehicle No. / Property Address"
                  />
                </div>

                {/* Conditional Survey Type for "Others" Department */}
                {selectedDepartment === "Others" && (
                  <div>
                    <label className="block font-bold mb-2 text-sm text-slate-700">
                      Survey Type{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <button
                        onClick={() =>
                          setShowSurveyTypeDropdown(
                            !showSurveyTypeDropdown,
                          )
                        }
                        className="w-full flex items-center justify-between bg-white border-2 border-slate-300 rounded-lg px-4 py-2.5 font-semibold text-sm hover:shadow-md transition-all"
                      >
                        <span>{customSurveyType}</span>
                        <ChevronDown
                          size={18}
                          className={`transition-transform ${showSurveyTypeDropdown
                            ? "rotate-180"
                            : ""
                            }`}
                        />
                      </button>

                      {showSurveyTypeDropdown && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border-2 border-slate-300 z-50 overflow-hidden">
                          {surveyTypes.map((type) => (
                            <button
                              key={type}
                              onClick={() => {
                                setCustomSurveyType(type);
                                setShowSurveyTypeDropdown(
                                  false,
                                );
                              }}
                              className={`w-full px-4 py-2.5 text-left text-sm font-medium transition-all ${customSurveyType === type
                                ? "bg-gradient-to-r bg-slate-100 text-slate-900 border-l-4 border-slate-500"
                                : "text-slate-700 hover:bg-slate-50"
                                }`}
                            >
                              {type}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Info Box */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 rounded-lg p-3">
                  <p className="text-xs text-blue-900 leading-relaxed">
                    <span className="font-bold">
                      Auto-Population:
                    </span>{" "}
                    All details will automatically populate on
                    the canvas sheets in the letterhead. Changes
                    are reflected in real-time.
                  </p>
                </div>
              </div>

              {/* RIGHT COLUMN - Stamp Upload */}
              <div className="flex-1 overflow-y-auto pr-2">
                {/* Stamp Upload Section - COMPACT VERSION */}
                <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl p-4 border-2 border-amber-200 shadow-sm">
                  {/* Header with Upload Button on Right */}
                  <div className="flex items-center justify-between mb-3">
                    <label className="font-bold text-amber-900 flex items-center gap-2 text-base">
                      <FileText size={18} strokeWidth={2.5} />
                      Stamp & Signature
                    </label>

                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept="image/png"
                        onChange={handleStampChange}
                        className="hidden"
                        id="stamp-upload"
                      />
                      <label
                        htmlFor="stamp-upload"
                        className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-yellow-600 text-white px-3 py-1.5 rounded-lg cursor-pointer hover:from-amber-700 hover:to-yellow-700 transition-all shadow-md font-semibold text-sm"
                      >
                        <Upload size={14} strokeWidth={2.5} />
                        Upload
                      </label>
                      {stampImage &&
                        stampImage !==
                        "https://images.unsplash.com/photo-1587569298236-28ceab2d321e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400" && (
                          <button
                            onClick={() => {
                              setStampImage(
                                "https://images.unsplash.com/photo-1587569298236-28ceab2d321e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
                              );
                              if (onStampImageChange) {
                                onStampImageChange(
                                  "https://images.unsplash.com/photo-1587569298236-28ceab2d321e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
                                );
                              }
                            }}
                            className="p-1.5 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-all"
                            title="Reset to Default Stamp"
                          >
                            <Trash2
                              size={14}
                              strokeWidth={2.5}
                            />
                          </button>
                        )}
                    </div>
                  </div>

                  {/* Compact Stamp Preview */}
                  <div className="bg-white rounded-lg border-2 border-yellow-300 p-2 flex items-center justify-center overflow-hidden shadow-inner">
                    <div className="w-full max-w-xs aspect-[3/2]">
                      {stampImage ? (
                        <img
                          src={stampImage}
                          alt="Stamp Preview"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-amber-400">
                          <FileText
                            size={48}
                            strokeWidth={1.5}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-amber-700 mt-2 text-center">
                    {stampImage ===
                      "https://images.unsplash.com/photo-1587569298236-28ceab2d321e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400"
                      ? "Default stamp (saved)"
                      : "Custom stamp uploaded"}
                  </p>

                  <p className="text-xs text-amber-600 mt-2 text-center font-medium">
                    450x300px (3:2), PNG, max 500KB
                  </p>
                </div>
              </div>
            </div>

            {/* BOTTOM ROW - FULL WIDTH LETTERHEAD PREVIEW */}
            <div className="bg-white rounded-xl border-2 border-slate-200 shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-slate-700 to-slate-600 text-white px-4 py-2 font-bold text-sm flex items-center gap-2">
                <Eye size={16} />
                Letterhead Preview (Sheet Benchmark)
              </div>

              {/* EXACT LETTERHEAD AS SHEET - NO PHONE NUMBER */}
              <div
                className={`bg-gradient-to-r ${currentColors.gradient} text-white p-3 flex items-start justify-between gap-4`}
              >
                {/* LEFT - Profile Section */}
                <div className="flex items-start gap-2 flex-1">
                  <div className="w-14 h-14 rounded-lg overflow-hidden border-2 border-white shadow-lg flex-shrink-0">
                    {profilePhoto ? (
                      <img
                        src={profilePhoto}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className={`w-full h-full flex items-center justify-center font-bold text-base bg-gradient-to-br ${profileType === "individual"
                          ? "from-blue-500 to-blue-800"
                          : "from-green-600 to-green-800"
                          }`}
                      >
                        {profileInitials}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold leading-tight">
                      {profileName}
                    </div>
                    <div className="text-xs text-white/80 italic leading-tight mt-1">
                      {profileSuffix}
                    </div>
                  </div>
                </div>

                {/* CENTER - Sheet Type & Ref */}
                <div className="text-center px-4 border-x border-white/30 flex-1">
                  <div className="text-sm font-bold leading-tight">
                    {currentSheetType === "photos"
                      ? "PHOTO SHEET"
                      : "DOCS SHEET"}
                  </div>
                  <div className="text-xs text-white/80 font-mono leading-tight mt-1">
                    {refNo}
                  </div>
                </div>

                {/* RIGHT - Survey Type & Asset + Stamp */}
                <div className="flex-1 flex items-start justify-end gap-3">
                  <div className="text-right flex-1">
                    <div className="text-sm font-bold leading-tight">
                      {surveyTypeLabel}
                    </div>
                    <div className="text-xs text-white/70 leading-tight mt-1">
                      {assetDetails}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 text-center border-t border-slate-200">
                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold">✓</span> This
                  preview matches the letterhead on each sheet
                  exactly. The stamp will be overlaid on every
                  sheet with transparent background.
                </p>
              </div>
            </div>
          </div>

          {/* Footer Actions - REDUCED PADDING */}
          <div className="border-t-2 border-slate-200 bg-gradient-to-b from-white to-slate-50 px-5 py-2 flex items-center justify-between flex-shrink-0 shadow-inner">
            <button
              onClick={() => setShowProfileModal(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-semibold transition-all border border-slate-300 text-xs"
            >
              <User size={14} strokeWidth={2.5} />
              Edit Profile
            </button>

            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-4 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-lg font-semibold border-2 border-slate-300 transition-all text-xs"
              >
                Cancel
              </button>
              <button
                onClick={saveSurveyDetails}
                className={`px-4 py-1.5 rounded-lg font-bold flex items-center gap-2 transition-all shadow-md hover:shadow-lg text-xs bg-gradient-to-r ${currentColors.badge} text-white hover:scale-105`}
              >
                <Save size={14} strokeWidth={2.5} />
                Save & Apply
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Modal */}
      {showProfileModal && (
        <>
          <div
            className="fixed inset-0 bg-black/70 print:hidden z-[1000]"
            onClick={() => setShowProfileModal(false)}
          />
          <div className="fixed inset-0 flex items-center justify-center p-4 print-hidden z-[1001]">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border-2 border-slate-200 animate-modal-in">
              {/* Profile Modal Header - ENHANCED */}
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-5 py-4 flex items-center justify-between">
                {/* LEFT - Close Button */}
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-all hover:rotate-90 duration-300"
                >
                  <X size={20} />
                </button>

                {/* CENTER - Dynamic Title (Username) + Suffix */}
                <div className="text-center">
                  <h3 className="font-bold text-lg">
                    {profileName ||
                      (profileType === "individual"
                        ? "Rajiv Chauhan"
                        : "TASK Insurance")}
                  </h3>
                  <p className="text-xs text-white/80 mt-0.5">
                    {customSuffix ||
                      (profileType === "individual"
                        ? "Surveyor & Loss Assessor"
                        : "Surveyors & Loss Assessors")}
                  </p>
                </div>

                {/* RIGHT - Profile Photo */}
                <div
                  className="w-14 h-14 rounded-xl overflow-hidden border-3 border-white shadow-lg cursor-pointer hover:scale-105 transition-transform"
                  onClick={() =>
                    document
                      .getElementById("profile-photo-upload")
                      ?.click()
                  }
                  title="Click to upload profile photo"
                >
                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-full h-full flex items-center justify-center font-bold text-lg bg-gradient-to-br ${profileType === "individual"
                        ? "from-blue-500 to-blue-800"
                        : "from-green-600 to-green-800"
                        }`}
                    >
                      {profileInitials}
                    </div>
                  )}
                </div>
              </div>

              {/* Profile Modal Content */}
              <div className="p-5 space-y-4">
                {/* Profile Type */}
                <div>
                  <label className="block font-semibold mb-2 text-sm text-slate-700">
                    Profile Type
                  </label>
                  <div className="flex gap-3">
                    <button
                      onClick={() =>
                        setProfileType("individual")
                      }
                      className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${profileType === "individual"
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                    >
                      Individual
                    </button>
                    <button
                      onClick={() => setProfileType("company")}
                      className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${profileType === "company"
                        ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-md"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                    >
                      Company
                    </button>
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="block font-semibold mb-1.5 text-sm text-slate-700">
                    {profileType === "individual"
                      ? "Your Name"
                      : "Company Name"}
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) =>
                      setProfileName(e.target.value)
                    }
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm placeholder:text-slate-400 placeholder:italic"
                    placeholder={
                      profileType === "individual"
                        ? "Rajiv Chauhan"
                        : "TASK Insurance"
                    }
                  />
                </div>

                {/* Suffix - Editable */}
                <div>
                  <label className="block font-semibold mb-1.5 text-sm text-slate-700">
                    Suffix (Editable)
                  </label>
                  <input
                    type="text"
                    value={customSuffix}
                    onChange={(e) =>
                      setCustomSuffix(e.target.value)
                    }
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm placeholder:text-slate-400"
                    placeholder={
                      profileType === "individual"
                        ? "Surveyor & Loss Assessor"
                        : "Surveyors & Loss Assessors"
                    }
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Leave blank for auto-generated suffix
                  </p>
                </div>

                {/* Mobile */}
                <div>
                  <label className="block font-semibold mb-1.5 text-sm text-slate-700">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={profileMobile}
                    onChange={(e) =>
                      setProfileMobile(e.target.value)
                    }
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm placeholder:text-slate-400"
                    placeholder="+91 8006003588"
                  />
                </div>

                {/* Photo Upload */}
                <div>
                  <label className="block font-semibold mb-2 text-sm text-slate-700">
                    Profile Photo
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={handleProfilePhotoChange}
                      className="hidden"
                      id="profile-photo-upload"
                    />
                    <label
                      htmlFor="profile-photo-upload"
                      className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md font-semibold text-sm"
                    >
                      <Upload size={16} strokeWidth={2.5} />
                      Upload Photo
                    </label>
                    {profilePhoto && (
                      <>
                        <img
                          src={profilePhoto}
                          alt="Profile"
                          className="w-12 h-12 rounded-lg object-cover border-2 border-blue-300 shadow-md"
                        />
                        <button
                          onClick={() => setProfilePhoto(null)}
                          className="p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-all"
                          title="Remove Photo"
                        >
                          <Trash2 size={16} strokeWidth={2.5} />
                        </button>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    JPEG or PNG, max 500KB
                  </p>
                </div>
              </div>

              {/* Profile Modal Footer */}
              <div className="border-t-2 border-slate-200 bg-slate-50 px-5 py-3 flex justify-between">
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg font-semibold transition-all text-sm flex items-center gap-2"
                >
                  <Trash2 size={16} strokeWidth={2.5} />
                  Logout
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowProfileModal(false)}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-semibold transition-all text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveProfile}
                    className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-semibold transition-all shadow-md hover:shadow-lg text-sm flex items-center gap-2"
                  >
                    <Save size={16} strokeWidth={2.5} />
                    Save Profile
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes modal-in {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(-20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-modal-in {
          animation: modal-in 0.3s ease-out;
        }
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
// console.log('[MiscTabBar] Component rendered with activeTab:', activeTab);
// console.log("[MiscTabBar] caseType:", caseType);
import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  ArrowLeft,
  FileText,
  AlertCircle,
  ClipboardCheck,
  FileCheck,
  Info,
  Calculator,
  FileSpreadsheet,
  Paperclip,
  Camera,
  FilePlus2,
  Video,
} from "lucide-react";
import { useAppSelector, useAppDispatch } from "../../store/hooks";
import { selectSelectedCase } from "../../store/selectors/selectedCaseSelectors";
import {
  setMiscCurrentTab,
  clearMiscCurrentTab,
} from "../../store/slices/miscCurrentTabSlice";
import { setCattleIntimationDetails } from "../../store/slices/miscIntimationSlice";
import { RootState } from "../../store/store";
import { miscIntimationService } from "../services/misc-intimation-service";
import { miscReportService } from "../services/misc-report-service";
import { toast } from "sonner";
import { useSelector } from "react-redux";

interface Tab {
  name: string;
  visited: boolean;
  active?: boolean;
  completed?: boolean;
  disabled?: boolean; // ✅ NEW - For disabling tabs based on status
}

interface MiscTabBarProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabName: string) => void;
  inspectionGenId?: string | null;
  caseType: "Pre-Inspection" | "Valuation";
}

export function MiscTabBar({
  tabs,
  activeTab,
  onTabChange,
  inspectionGenId,
  caseType,
}: MiscTabBarProps) {
  console.log("[MiscTabBar] Component rendered with activeTab:", activeTab);

  // Get navigation and selected case from Redux
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const selectedCase = useAppSelector(selectSelectedCase);
  const [searchParams] = useSearchParams();

  const sharedTab = searchParams.get("sharedTab");

const cattlePhotoUploadBypassed =
  searchParams.get("photoUploadBypassed") === "true";


  const sharedNonMotorType =
    searchParams.get("nonMotorType") || searchParams.get("type");
  const isSharedEngineeringLink =
  (sharedNonMotorType?.toLowerCase() === "engineering" ||
    sharedNonMotorType?.toLowerCase() === "liability") &&
  (sharedTab === "field-survey" || sharedTab === "esr");
  console.log(
    "[MiscTabBar] Shared Engineering Link:",
    isSharedEngineeringLink,
    "sharedTab:",
    sharedTab,
    "sharedNonMotorType:",
    sharedNonMotorType,
  );

  // Get intimation details from Redux for Photo Wizard query parameters
  const cattleIntimationDetails = useAppSelector(
    (state: RootState) => state.miscIntimation.cattleIntimationDetails,
  );

  // Watch for status refresh trigger
  const statusRefreshTrigger = useAppSelector(
    (state: RootState) => state.miscIntimation.statusRefreshTrigger,
  );

  console.log("[MiscTabBar] === REDUX DATA DEBUG ===");
  console.log("[MiscTabBar] Selected case from Redux:", selectedCase);
  console.log("[MiscTabBar] Selected case type:", typeof selectedCase);
  console.log("[MiscTabBar] Selected case is null?", selectedCase === null);
  console.log(
    "[MiscTabBar] Selected case keys:",
    selectedCase ? Object.keys(selectedCase) : "N/A",
  );
  console.log("[MiscTabBar] Current Status:", selectedCase?.currentStatus);
  console.log(
    "[MiscTabBar] Cattle Intimation Details:",
    cattleIntimationDetails,
  );
  console.log("[MiscTabBar] Status Refresh Trigger:", statusRefreshTrigger);

  // Extract ref no and asset detail from selected case
  //const refNo = selectedCase?.refNo || 'REF-001';
  //const assetDetail = selectedCase?.assetDetail || 'N/A';
  //kishore start
  console.log("selectedCase:", selectedCase);
  console.log("cattleIntimationDetails:", cattleIntimationDetails);
  const [isViewingReport, setIsViewingReport] = useState(false);

  const refNo =
    cattleIntimationDetails?.metaData?.referenceNo ??
    selectedCase?.refNo ??
    "REF-001";
  const assetDetail =
    cattleIntimationDetails?.assetDetail ?? selectedCase?.assetDetail ?? "N/A";
  const isCattleCase =
    String(cattleIntimationDetails?.nonMotorType || "").toLowerCase() ===
      "cattle" ||
    String(selectedCase?.nonMotorType || "").toLowerCase() === "cattle" ||
    selectedCase?.dashboardType === "misc";
  //kishore end
  // Get current status from cattleIntimationDetails (fresher data) or fallback to selectedCase
  const currentStatus =
    cattleIntimationDetails?.currentStatus || selectedCase?.currentStatus || 1;

  console.log("[MiscTabBar] Extracted Ref No:", refNo);
  console.log("[MiscTabBar] Extracted Asset Detail:", assetDetail);
  console.log("[MiscTabBar] Extracted Current Status:", currentStatus);
  console.log("[MiscTabBar] selectedCase?.refNo:", selectedCase?.refNo);
  console.log(
    "[MiscTabBar] selectedCase?.assetDetail:",
    selectedCase?.assetDetail,
  );
  console.log("[MiscTabBar] === END DEBUG ===");

  /**
   * Determines if a tab should be disabled based on currentStatus
   *
   * Status-based tab access rules:
   * - Status 1: Only "Intimation" tab enabled
   * - Status 12: "Intimation" and "Incident detail" tabs enabled
   * - Status 26: ALL TABS ENABLED (special case)
   * - Status 35: "Intimation", "Incident detail", and "Preliminary Stage" tabs enabled
   * - Status 38: Above tabs + "Assessment" tab enabled
   * - Status 39: All tabs enabled (including "Conclusion")
   *
   * Tab order (index): Intimation(0), Incident detail(1), Preliminary Stage(2), Assessment(3), Conclusion(4), etc.
   */

  const nonMotorType = useSelector(
    (state: any) => state.miscIntimation.nonMotorType,
  );
  console.log(
    "[MiscTabBar] FINAL nonMotorType:",
    nonMotorType,
    "URL:",
    window.location.search,
    "activeTab:",
    activeTab,
  );

  const FINAL_TABS_OVERRIDE = ["Annexure", "Report Generation"];

//   const isTabDisabled = (tabName: string, currentStatus: number): boolean => {
//     const type = nonMotorType?.toLowerCase();
//     const sharedEngineering =
//       (sharedTab === "field-survey" || sharedTab === "esr") &&
//       (sharedNonMotorType?.toLowerCase() === "engineering" ||
//         sharedNonMotorType?.toLowerCase() === "liability");

//     console.log(
//       "[MiscTabBar] Checking tab:",
//       tabName,
//       currentStatus,
//       type,
//       "sharedEngineering:",
//       isSharedEngineeringLink,
//     );

//     // Live Verification is available across all claim modules/tabs
//     // (Cattle, Fire, Engineering, Marine, PI/Valuation, Motor).
//     if (tabName === "Live Verification") {
//       return false;
//     }

//     // ============================================================
//     // SHARED ENGINEERING LINK
//     // ============================================================
//     // A Field Survey / ESR shared link already identifies the
//     // Engineering workflow and should not be blocked by the
//     // normal currentStatus progression.
//     if (isSharedEngineeringLink) {
//       return false;
//     }

//     if (tabName === "Valuation") {
//       return caseType !== "Valuation";
//     }


// // Only unlock Cattle workflow when user selects Open Case Anyway
// // Open only Incident Detail for Cattle when photo upload is bypassed
// if (
//   isCattleCase &&
//   cattlePhotoUploadBypassed &&
//   tabName === "Incident detail"
// ) {
//   return false;
// }


//     if (
//       tabName === "Assessment Details" ||
//       tabName === "Analysis & Inspection"
//     ) {
//       return false;
//     }

//     // ─────────────────────────────────────────────
//     // 1. MARINE JIR SPECIFIC LOCKING ENGINE RULES
//     // ─────────────────────────────────────────────
//     if (type === "marine") {
//       if (tabName === "JIR") {
//         return currentStatus < 12;
//       }

//       if (tabName === "Preliminary Stage") {
//         return currentStatus < 15;
//       }
//     }

//     // ─────────────────────────────────────────────
//     // 2. FIRE WORKFLOW RULES
//     // ─────────────────────────────────────────────
//     if (type === "fire") {
//       // Fire sections are available immediately after intimation creation;
//       // photo/document upload is optional and report readiness enforces content.
//       return false;
//     }

//     // ─────────────────────────────────────────────
//     // 3. GLOBAL UNLOCKS
//     // ─────────────────────────────────────────────
//     if (currentStatus === 26 || currentStatus === 34) {
//       return false;
//     }

//     // ─────────────────────────────────────────────
//     // 3. ENGINEERING / LIABILITY RULES
//     // ─────────────────────────────────────────────
//     if (type === "engineering" || type === "liability") {
//       const engineeringAccessMap: Record<string, number> = {
//         Intimation: 1,
//         "Field Survey": 12,
//         ESR: 35,
//         "Preliminary Stage": 36,
//         Assessment: 36,
//         "Live Verification": 1,
//         Conclusion: 39,
//         Annexure: 39,
//         "Report Generation": 39,
//       };

//       const reqStatus = engineeringAccessMap[tabName];

//       if (reqStatus === undefined) return false;

//       return currentStatus < reqStatus;
//     }

//     // ─────────────────────────────────────────────
//     // 4. DEFAULT WORKFLOW FALLBACK MAP
//     // ─────────────────────────────────────────────
//     const tabAccessMap: Record<string, number> = {
//       Intimation: 1,
//       "Incident detail": 12,
//       "Preliminary Stage": 34,
//       Assessment: 36,
//       Conclusion: 39,
//       Procedure: 39,
//       Schedule: 39,
//       "General Details": 39,
//       "Live Verification": 1,
//       Annexure: 39,
//       "Report Generation": 39,
//     };

//     const requiredStatus = tabAccessMap[tabName];

//     if (!requiredStatus) return true;

//     return currentStatus < requiredStatus;
//   };
  
// All visible tabs are always accessible.
const isTabDisabled = (
  _tabName: string,
  _currentStatus: number
): boolean => {
  return false;
};
// // Marine: Open only Field Survey (UI tab is Incident detail)
// if (
//   cattlePhotoUploadBypassed &&
//   selectedCase?.dashboardType === "marine" &&
//   _tabName === "Incident detail"
// ) {
//   return false;
// }

// // Engineering: Open only Field Survey
// if (
//   cattlePhotoUploadBypassed &&
//   selectedCase?.dashboardType === "engineering" &&
//   _tabName === "Field Survey"
// ) {
//   return false;
// }

//     if (
//       _tabName === "Assessment Details" ||
//       tabName === "Analysis & Inspection"
//     ) {
//       return false;
//     }

//     // ─────────────────────────────────────────────
//     // 1. MARINE JIR SPECIFIC LOCKING ENGINE RULES
//     // ─────────────────────────────────────────────
//     if (type === "marine") {
//       if (tabName === "JIR") {
//         return currentStatus < 12;
//       }

//       if (tabName === "Preliminary Stage") {
//         return currentStatus < 15;
//       }
//     }

//     // ─────────────────────────────────────────────
//     // 2. FIRE WORKFLOW RULES
//     // ─────────────────────────────────────────────
//     if (type === "fire") {
//       // Fire sections are available immediately after intimation creation;
//       // photo/document upload is optional and report readiness enforces content.
//       return false;
//     }

//     // ─────────────────────────────────────────────
//     // 3. GLOBAL UNLOCKS
//     // ─────────────────────────────────────────────
//     if (currentStatus === 26 || currentStatus === 34) {
//       return false;
//     }

//     // ─────────────────────────────────────────────
//     // 3. ENGINEERING / LIABILITY RULES
//     // ─────────────────────────────────────────────
//     if (type === "engineering" || type === "liability") {
//       const engineeringAccessMap: Record<string, number> = {
//         Intimation: 1,
//         "Field Survey": 12,
//         ESR: 35,
//         "Preliminary Stage": 36,
//         Assessment: 36,
//         "Live Verification": 1,
//         Conclusion: 39,
//         Annexure: 39,
//         "Report Generation": 39,
//       };

//       const reqStatus = engineeringAccessMap[tabName];

//       if (reqStatus === undefined) return false;

//       return currentStatus < reqStatus;
//     }

//     // ─────────────────────────────────────────────
//     // 4. DEFAULT WORKFLOW FALLBACK MAP
//     // ─────────────────────────────────────────────
//     const tabAccessMap: Record<string, number> = {
//       Intimation: 1,
//       "Incident detail": 12,
//       "Preliminary Stage": 34,
//       Assessment: 36,
//       Conclusion: 39,
//       Procedure: 39,
//       Schedule: 39,
//       "General Details": 39,
//       "Live Verification": 1,
//       Annexure: 39,
//       "Report Generation": 39,
//     };

//     const requiredStatus = tabAccessMap[tabName];

//     if (!requiredStatus) return true;

//     return currentStatus < requiredStatus;
//   };
  const getTabIcon = (tabName: string) => {
    const iconMap: Record<string, any> = {
      Intimation: FileText,
      "Incident detail": AlertCircle,
      "Field Survey": AlertCircle,
      JIR: ClipboardCheck,
      ESR: FileText,
      FSR: FileText,
      "Preliminary Stage": ClipboardCheck,
      Procedure: FileCheck,
      "General Details": Info,
      Assessment: Calculator,
      "Live Verification": Video,
      Conclusion: FileSpreadsheet,
      Schedule: FileSpreadsheet,
      Annexure: Paperclip,
      "Report Generation": FilePlus2,
    };
    return iconMap[tabName] || FileText;
  };

  const handleBackToDashboard = () => {
    console.log(
      "[MiscTabBar] Back button clicked, navigating to misc dashboard",
    );
    navigate(-1);
  };

  useEffect(() => {
    // Set the current tab in Redux when the activeTab changes
    console.log("[MiscTabBar] Setting current tab in Redux:", activeTab);
    dispatch(setMiscCurrentTab(activeTab));
  }, [activeTab, dispatch]);

  useEffect(() => {
    // Clear the current tab in Redux when the component unmounts
    console.log("[MiscTabBar] Component mounting - tab tracking initialized");
    return () => {
      console.log(
        "[MiscTabBar] Component unmounting - clearing current tab from Redux",
      );
      dispatch(clearMiscCurrentTab());
    };
  }, [dispatch]);

  useEffect(() => {
    // Fetch cattle intimation details when status refresh is triggered
    const fetchCattleIntimationDetails = async () => {
      console.log(
        "[MiscTabBar] ========== STATUS REFRESH TRIGGERED ==========",
      );
      console.log(
        "[MiscTabBar] Status refresh trigger value:",
        statusRefreshTrigger,
      );

      // Get cattleIntimationGenId from Redux or selectedCase
      const cattleIntimationGenId =
        cattleIntimationDetails?.metaData?.cattleIntimationGenId;

      if (!cattleIntimationGenId) {
        console.error(
          "[MiscTabBar] No cattleIntimationGenId available for status refresh",
        );
        return;
      }

      console.log(
        "[MiscTabBar] Fetching latest status for cattleIntimationGenId:",
        cattleIntimationGenId,
      );

      try {
        const response = await miscIntimationService.getCattleIntimationDetails(
          {
            cattleIntimationGenId: cattleIntimationGenId,
          },
        );

        console.log("[MiscTabBar] API response received:", response);
        console.log(
          "[MiscTabBar] New currentStatus:",
          response.data.currentStatus,
        );
        console.log(
          "[MiscTabBar] New currentStatusDes:",
          response.data.currentStatusDes,
        );

        // Update Redux with fresh data including new status
        dispatch(setCattleIntimationDetails(response.data));

        // Also need to update selectedCase if it's using currentStatus
        // This might require another dispatch to update selectedCaseSlice if needed

        console.log("[MiscTabBar] ✅ Status refreshed successfully!");
        console.log(
          "[MiscTabBar] Tabs will now re-evaluate their lock status based on new currentStatus",
        );
      } catch (error) {
        console.error(
          "[MiscTabBar] Error fetching cattle intimation details:",
          error,
        );
        toast.error("Failed to refresh status. Please reload the page.");
      }
    };

    // Only fetch if trigger value is greater than 0 (ignore initial state)
    if (statusRefreshTrigger > 0) {
      fetchCattleIntimationDetails();
    }
  }, [
    statusRefreshTrigger,
    cattleIntimationDetails?.metaData?.cattleIntimationGenId,
    dispatch,
  ]);

  const handleViewReport = async () => {
    if (!refNo || refNo === "REF-001") {
      toast.error("Reference number is not available for this case.");
      return;
    }

    setIsViewingReport(true);
    try {
      const response = await miscReportService.fetchFilesFromFileSystem({
        referenceNo: refNo,
        type: "document",
        size: 200,
      });
      const files = response?.data || [];
      let mergedReport = files.find((file) =>
        /merge(file)?|merged[_\s-]?report/i.test(file.docName || ""),
      );

      if (!mergedReport?.base64Data) {
        const reportFiles = await miscReportService.fetchFilesFromFileSystem({
          referenceNo: refNo,
          type: "report",
          size: 200,
        });
        mergedReport = (reportFiles?.data || []).find((file) =>
          /merge(file)?|merged[_\s-]?report/i.test(file.docName || ""),
        );
      }

      if (!mergedReport?.base64Data) {
        toast.error("Final report has not been generated yet.", {
          description:
            "Please generate the report from the Report Generation tab first. Existing reports are opened without regeneration.",
          duration: 6000,
        });
        return;
      }

      const base64 = mergedReport.base64Data.includes(",")
        ? mergedReport.base64Data.split(",")[1]
        : mergedReport.base64Data;
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index++) {
        bytes[index] = binary.charCodeAt(index);
      }
      const blob = new Blob([bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const opened = window.open(url, "_blank");
      if (!opened) {
        toast.error("Unable to open the report. Please allow pop-ups.");
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error: any) {
      toast.error("Unable to open the saved report.", {
        description: error?.message || "Please try again later.",
      });
    } finally {
      setIsViewingReport(false);
    }
  };

  return (
    <>
      {/* SubBar - Orange Bar */}
      <div className="bg-orange-600 text-white px-4 py-2 flex items-center gap-3 fixed left-0 right-0 top-14 h-12 z-40 shadow-md overflow-hidden print:hidden">
        <div className="flex items-center gap-3 flex-shrink-0">
          {/* TODO: Navigate to Miscellaneous Dashboard */}
          <button
            title="Back to Dashboard"
            className="px-3 py-1.5 rounded-lg border border-white/30 bg-white/10 text-white hover:bg-white/20 transition-all duration-200 hover:shadow-lg hover:scale-105 backdrop-blur-sm flex-shrink-0"
            onClick={handleBackToDashboard}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          {/* Embedded Branding - Not clickable - Faded to look embedded */}
          <div className="px-3 lg:px-4 py-1.5 rounded-md bg-[#c2410c] border border-orange-800/50 opacity-60 pointer-events-none select-none flex-shrink-0">
            <span className="font-bold whitespace-nowrap tracking-wider text-xs lg:text-sm text-orange-200">
              SURVEY-WIZARD 
            </span>
          </div>

          {/* TODO: Database Integration - Reference number will come from database */}
          <div className=" sm:flex ml-1.5 px-3 py-1.5 rounded-lg border border-white/20 bg-white/5 font-semibold shadow-sm backdrop-blur-sm min-w-[200px] lg:min-w-[280px] flex-shrink-0">
            <span className="text-xs lg:text-sm text-white">
              Ref No: <strong className="text-white">{refNo}</strong>
            </span>
          </div>

          {/* TODO: Database Integration - Asset details will come from database */}
          <div className=" md:flex ml-1.5 px-3 py-1.5 rounded-lg border border-white/30 bg-black/20 shadow-sm backdrop-blur-sm flex-shrink-0">
            <span className="text-xs lg:text-sm text-white">
              Asset: <strong className="text-blue-200">{assetDetail}</strong>
            </span>
          </div>

          {isCattleCase && (
            <button
              type="button"
              onClick={() => navigate("/misc/dashboard?type=misc")}
              title="Back to Cattle Dashboard"
              className="ml-1.5 px-3 py-1.5 rounded-lg border border-white/40 bg-white/10 text-white hover:bg-white/20 transition-colors text-xs lg:text-sm font-semibold flex items-center gap-1.5 flex-shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </button>
          )}
        </div>

        <div className="ml-auto flex gap-2 items-center flex-shrink-0">
        <button
          type="button"
          title="View the saved report without regenerating it"
          onClick={handleViewReport}
          disabled={isViewingReport}
          className="bg-gradient-to-r from-green-500 to-green-600 text-white border border-green-400 px-3 lg:px-4 py-1.5 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 text-sm font-semibold hover:shadow-lg transform hover:scale-105 shadow-md flex items-center gap-2 disabled:opacity-70 disabled:cursor-wait"
        >
            <svg
              className="w-4 h-4 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          <span className="hidden lg:inline whitespace-nowrap">
            {isViewingReport ? "Opening..." : "View Report"}
          </span>
        </button>
        </div>
      </div>

      {/* TabBar - Yellow Bar */}
      <div className="bg-yellow-400 px-4 flex items-center gap-1.5 fixed left-0 right-0 top-26 h-11 z-30 overflow-x-auto whitespace-nowrap print:hidden">
        {/* Tabs Section */}
        <div className="flex items-center gap-1.5 flex-1 h-full">
          {tabs.map((tab, index) => {
            const Icon = getTabIcon(tab.name);
            const isCompleted = tab.completed || false;
            const isDisabled = isTabDisabled(tab.name, currentStatus);

  return (
              <div
                key={tab.name}
                onClick={() => {
                  if (isDisabled) {
                    console.log(
                      "[MiscTabBar] Tab click prevented - Tab is disabled:",
                      tab.name,
                    );
                    return; // Prevent navigation if tab is disabled
                  }
                  console.log("[MiscTabBar] Tab clicked:", tab.name);
                  onTabChange(tab.name);
                }}
                title={
                  isDisabled
                    ? tab.name === "Incident detail"
                      ? "Please upload at least one image and document using the app or Photo Wizard to proceed to this form"
                      : `${tab.name} (Locked - Complete previous steps)`
                    : nonMotorType?.toLowerCase() === "marine" &&
                        tab.name === "Incident detail"
                      ? "Field Survey"
                      : tab.name
                }
                className={`relative min-w-36 px-4 h-full flex items-center justify-center font-semibold text-sm border-b-3 transition-colors ${
                  isDisabled
                    ? "opacity-40 cursor-not-allowed bg-yellow-200"
                    : tab.active
                      ? "bg-yellow-500 border-blue-600 text-black cursor-pointer"
                      : "border-transparent text-gray-800 hover:bg-yellow-300 cursor-pointer"
                }`}
              >
                {/* Icon and Text */}
                <div
                  className={`flex items-center gap-2 ${isDisabled ? "pointer-events-none" : ""}`}
                >
                  <Icon className="h-5 w-5" />
                  <span>
                    {nonMotorType?.toLowerCase() === "marine" &&
                    tab.name === "Incident detail"
                      ? "Field Survey"
                      : tab.name}
                  </span>
                  {/* Lock icon for disabled tabs */}
                  {isDisabled && (
                    <svg
                      className="w-3 h-3 text-gray-600 ml-1"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                {/* Completion indicator - small green checkmark for completed tabs that are not active */}
                {isCompleted && !tab.active && !isDisabled && (
                  <div className="absolute top-1 right-1 w-3 h-3 bg-green-500 rounded-full border border-white flex items-center justify-center">
                    <svg
                      className="w-2 h-2 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth={4}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Photo-Wizard Button - Right Side */}
        <div className="flex-shrink-0 flex items-center h-full ml-2 gap-2">
          <button
            onClick={() => {
              console.log("[MiscTabBar] Photo Wizard button clicked");
              console.log("[MiscTabBar] Current refNo:", refNo);

              // Extract query parameters from intimation Redux state
              const cattleIntimationGenId =
                cattleIntimationDetails?.metaData?.cattleIntimationGenId;
              const assetDetailParam = cattleIntimationDetails?.assetDetail;

              console.log("[MiscTabBar] Photo Wizard navigation parameters:");
              console.log("  - refNo:", refNo);
              console.log("  - cattleIntimationGenId:", cattleIntimationGenId);
              console.log("  - assetDetail:", assetDetailParam);

              // Build query parameters
              const queryParams = new URLSearchParams();
              if (inspectionGenId) {
                queryParams.append("inspectionGenId", inspectionGenId);
              }
              if (
                cattleIntimationGenId !== undefined &&
                cattleIntimationGenId !== null
              ) {
                queryParams.append(
                  "cattleIntimationGenId",
                  String(cattleIntimationGenId),
                );
              }
              if (assetDetailParam) {
                queryParams.append("assetDetail", assetDetailParam);
              }

              const queryString = queryParams.toString();
              const fullUrl = `/misc/photo-wizard/${encodeURIComponent(refNo)}${queryString ? `?${queryString}` : ""}`;

              console.log("[MiscTabBar] Navigating to:", fullUrl);

              // Navigate to photo wizard route with refNo parameter and query params
              console.log("Before navigate:", cattleIntimationDetails);
              navigate(fullUrl);
            }}
            title="Photo Wizard"
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border border-blue-400 px-3 lg:px-4 py-1.5 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 text-sm font-semibold hover:shadow-lg transform hover:scale-105 shadow-md flex items-center gap-2"
          >
            <Camera className="w-4 h-4 flex-shrink-0" />
            <span className="whitespace-nowrap">Photo Wizard</span>
          </button>

          {/* TODO: TEMPORARY - Photo Wizard View Button (REMOVE LATER) */}
          {/* <button
            onClick={() => {
              console.log('[MiscTabBar] Photo Wizard View button clicked (TEMPORARY)');

              // Hardcoded parameters (TEMPORARY - REMOVE LATER)
              const hardcodedUrl = '/misc/photowizardView?assetNumber=CATTLE-TAG-8130&companyGenId=admin%40allied.co.in&referenceNo=SM0012%2FATLS%2F2026-27%2F143&insuranceGenId=46';

              console.log('[MiscTabBar] Navigating to (HARDCODED):', hardcodedUrl);

              // Navigate to photo wizard view route with hardcoded parameters
              navigate(hardcodedUrl);
            }}
            title="Photo Wizard View (TEMPORARY)"
            className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border border-purple-400 px-3 lg:px-4 py-1.5 rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 text-sm font-semibold hover:shadow-lg transform hover:scale-105 shadow-md flex items-center gap-2"
          >
            <Camera className="w-4 h-4 flex-shrink-0" />
            <span className="hidden lg:inline whitespace-nowrap">View</span>
          </button> */}
        </div>
      </div>
    </>
  );
}

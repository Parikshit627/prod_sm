import React, { useState, useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { PlaceholderPage } from "../pages/PlaceholderPage";
import {
  MiscDashboard,
  type CaseData,
} from "../MiscModule/Pages/MiscDashboard";
import { CattleClaimSync } from "../MiscModule/Pages/CattleClaimSync";
import { MiscSurveyWizard } from "../MiscModule/Workflow/MiscSurveyWizard";
import { IntimationMisc } from "../MiscModule/Workflow/IntimationMisc";
import { DynamicPhotoWizard } from "../MiscModule/MIscPhotoWizard/DynamicPhotoWizard";
import { PhotoWizardView } from "../MiscModule/Workflow/PhotoWizardView";
import { setSelectedCase } from "../store/slices/selectedCaseSlice";
import { MarineIntimation } from "../MiscModule/Workflow/MarineIntimation";
import InspectionForm from "../MiscModule/Pages/InspectionForm";
import InspectionView from "../MiscModule/Pages/InspectionView";

import { EngineeringIntimation } from "../MiscModule/Workflow/EngineeringIntimation";
import { FireIntimation } from "../MiscModule/Workflow/FireIntimation";
import PiDashboard from "../components/dashboards/PiDashboard";

const OwnerLivePage = React.lazy(
  () => import("../MiscModule/LiveVerification/OwnerLivePage"),
);
const LiveVerificationStandalone = React.lazy(
  () => import("../MiscModule/LiveVerification/LiveVerificationStandalone"),
);
console.log("[MiscRouter] Component imports loaded");

interface MiscRouterProps {
  showToast: (message: string, duration?: number) => void;
}

export function MiscRouter({ showToast }: MiscRouterProps) {
  console.log("[MiscRouter] MiscRouter component rendered");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Dark mode state - sync with global theme
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      return saved === "dark";
    }
    return false;
  });

  // Sync dark mode with localStorage and DOM
  useEffect(() => {
    console.log("[MiscRouter] Dark mode state changed:", isDark);
    if (isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  // Handle ref number click - save case data to Redux and navigate to survey page
  const handleRefNoClick = (caseData: CaseData) => {
    console.log("[MiscRouter] Ref number clicked:", caseData.refNo);
    console.log("[MiscRouter] Case data:", caseData);
    console.log(
      "[MiscRouter] Cattle Intimation Gen ID:",
      caseData.cattleIntimationGenId,
    );

    // Save case data to Redux before navigating
    console.log("[MiscRouter] Dispatching setSelectedCase action to Redux");
    dispatch(setSelectedCase(caseData));

    // URL-encode the reference number to handle special characters (/, ?, #, etc.)
    const encodedRefNo = encodeURIComponent(caseData.refNo);
    console.log("[MiscRouter] Encoded ref number:", encodedRefNo);
    console.log(
      "[MiscRouter] Navigating to survey wizard for:",
      caseData.refNo,
    );

    // Navigate with cattleIntimationGenId as query parameter
    // Navigate with cattleIntimationGenId and optional Cattle photo bypass
const queryParams = new URLSearchParams();

queryParams.set(
  "cattleIntimationGenId",
  String(caseData.cattleIntimationGenId),
);

// Bypass photo upload only for Cattle cases
if (
  caseData.photoUploadBypassed === true &&
  (caseData.dashboardType === "misc" ||
    caseData.dashboardType === "cattle")
) {
  queryParams.set("photoUploadBypassed", "true");
}

// Marine and Engineering photo upload bypass only
if (
  caseData.photoUploadBypassed === true &&
  (caseData.dashboardType === "marine" ||
    caseData.dashboardType === "engineering")
) {
  queryParams.set("photoUploadBypassed", "true");
}

navigate(`/misc/${encodedRefNo}?${queryParams.toString()}`);
  };

  // Handle "Add New Case" button click - navigate to create new case page
  const handleAddNewCase = (type: string) => {
    console.log("[MiscRouter] Add New Case clicked, type:", type);

    if (type === "marine") {
      navigate("/misc/create-new-marine-case");
    } else if (type === "engineering") {
      //abhi
      navigate("/misc/create-new-engineering-case");
    } else if (type === "fire") {
      navigate("/misc/create-new-fire-case");
    } else {
      navigate("/misc/create-new-case");
    }
  };

  const handleInspectionAndValuation = (type: string) => {
    console.log("[MiscRouter] Inspection and Valuation clicked, type:", type);
    navigate(`/misc/inspection-form?type=${type}`);
  };

  return (
    <Routes>
      {/* Create New Case - Intimation form with empty data */}
      <Route
        path="/create-new-case"
        element={<IntimationMisc useEmptyForm={true} />}
      />

      {/* Inspection Form - Dynamic route for specific reference numbers */}
      <Route path="/inspection-form/:refNo" element={<InspectionForm />} />

      <Route path="/pi-dashboard" element={<PiDashboard />} />

      <Route path="/inspection/view" element={<MiscSurveyWizard />} />

      {/* Cattle claim synchronization */}
      <Route path="/cattle-claim-sync" element={<CattleClaimSync />} />
      {/* Photo Wizard View - Public page accessible without authentication */}
      <Route path="/photowizardView" element={<PhotoWizardView />} />

      {/* Live verification owner page - public, token bound, header hidden */}
      <Route
        path="/live/:token"
        element={
          <React.Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-600">
                Loading live verification...
              </div>
            }
          >
            <OwnerLivePage />
          </React.Suspense>
        }
      />

      {/* Standalone Live Verification (embedded by Angular survey flows e.g. Motor) */}
      <Route
        path="/live-verify"
        element={
          <React.Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-600">
                Loading live verification...
              </div>
            }
          >
            <LiveVerificationStandalone />
          </React.Suspense>
        }
      />

      {/* Photo Wizard - Dynamic route with refNo parameter */}
      <Route path="/photo-wizard/:refNo" element={<DynamicPhotoWizard />} />

      {/* Misc Dashboard route */}
      <Route
        path="/dashboard"
        element={
          <MiscDashboard
            isDark={isDark}
            setIsDark={setIsDark}
            onRefNoClick={handleRefNoClick}
            onAddNewCase={handleAddNewCase}
            onInspectionAndValuation={handleInspectionAndValuation}
          />
        }
      />

      {/* Default Misc route - redirect to dashboard */}
      <Route
        path="/"
        element={
          <MiscDashboard
            isDark={isDark}
            setIsDark={setIsDark}
            onRefNoClick={handleRefNoClick}
            onAddNewCase={handleAddNewCase}
            onInspectionAndValuation={handleInspectionAndValuation}
          />
        }
      />

      {/* Misc Survey Wizard - Dynamic route for specific reference numbers (must be last) */}
      <Route path="/:refNo" element={<MiscSurveyWizard />} />
      <Route
        path="/create-new-marine-case"
        element={<MarineIntimation useEmptyForm={true} />}
      />
      <Route
        path="/create-new-engineering-case"
        element={<EngineeringIntimation useEmptyForm={true} />}
      />
      <Route
        path="/create-new-fire-case"
        element={<FireIntimation useEmptyForm={true} />}
      />

      <Route path="/inspection-form" element={<InspectionForm />} />
    </Routes>
  );
}

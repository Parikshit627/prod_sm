import React, { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { MotorPage } from '../pages/MotorPage';
import { MotorSurveyRoute } from '../pages/MotorSurveyRoute';
import { PhotoWizardPage } from '../pages/PhotoWizardPage';

/**
 * Motor Module Router
 * 
 * Handles all routing for the Motor module (/motor/*):
 * 
 * Routes:
 * - /motor -> Motor Dashboard (case list)
 * - /motor/photoWizard/:refNo -> Photo Wizard for a case
 * - /motor/:refNo -> Motor Survey page for a specific case
 * 
 * This router manages:
 * - Case selection state
 * - Navigation between motor dashboard and survey pages
 * - URL-safe reference number conversion (replacing "/" with "-")
 */

interface MotorRouterProps {
  showToast: (message: string, duration?: number) => void;
}

export function MotorRouter({ showToast }: MotorRouterProps) {
  console.log('[MotorRouter] MotorRouter component rendered');

  const [selectedCase, setSelectedCase] = useState<any>(null); // Selected case data
  const navigate = useNavigate();

  // Handle navigation from Motor Dashboard to Survey System
  const handleNavigateToCase = (caseData: any) => {
    console.log('[MotorRouter] handleNavigateToCase called with caseData:', caseData);
    setSelectedCase(caseData);
    // Navigate to the motor survey route with the reference number
    // Replace "/" with "-" in the reference number for URL compatibility
    const refNo = caseData.referenceNo || caseData.refNo || '';
    const urlSafeRefNo = refNo.replace(/\//g, '-');
    console.log('[MotorRouter] Original refNo:', refNo, 'URL-safe refNo:', urlSafeRefNo);
    navigate(`/motor/${urlSafeRefNo}`);
  };

  // Handle back to dashboard from survey
  const handleBackToDashboard = () => {
    console.log('[MotorRouter] handleBackToDashboard called');
    setSelectedCase(null);
    navigate('/motor');
  };

  return (
    <Routes>
      {/* Motor Dashboard route */}
      <Route
        path="/"
        element={
          <MotorPage
            showToast={showToast}
            onNavigateToCase={handleNavigateToCase}
          />
        }
      />

      {/* Photo Wizard route - must come before /motor/:refNo */}
      <Route
        path="/photoWizard/:refNo"
        element={<PhotoWizardPage />}
      />

      {/* Motor Survey route with reference number */}
      <Route
        path="/:refNo"
        element={
          <MotorSurveyRoute
            selectedCase={selectedCase}
            showToast={showToast}
            onBackToDashboard={handleBackToDashboard}
          />
        }
      />
    </Routes>
  );
}

console.log('[MotorRouter] MotorRouter component loaded');
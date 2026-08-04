import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { DashboardPage } from '../pages/DashboardPage';
import { MotorRouter } from './MotorRouter';
import { MiscRouter } from './MiscRouter';
import { AccountsPage } from '../pages/AccountsPage';
import { BillingPage } from '../pages/BillingPage';
import { PlaceholderPage } from '../pages/PlaceholderPage';
import { LoginPage } from '../pages/LoginPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { CompanyRegistrationPage } from '../pages/CompanyRegistrationPage';
import { CreateNewCasePage } from '../pages/CreateNewCasePage';
import { UserSettingsPage } from '../pages/UserSettings/UserSettingsPage';
import { UpdateProfilePage } from '../pages/UserSettings/UpdateProfilePage';
import { UserProfilePage } from '../pages/UserProfile/UserProfilePage';
import { AddNewRolePage } from '../pages/AddNewRolePage';
import { MasterDataPage } from '../pages/MasterDataPage';
import { LetterHeadPage } from '../pages/LetterHeadPage';
import PiDashboard from '../components/dashboards/PiDashboard';

/**
 * Main Application Router
 * 
 * This is the root router that handles top-level application routes.
 * Module-specific routes (e.g., Motor, Marine, Fire) are delegated to their respective routers:
 * 
 * - /motor/* -> MotorRouter.tsx
 * - /misc/* -> MiscRouter.tsx
 * - /marine/* -> (Future: MarineRouter.tsx)
 * - /fire/* -> (Future: FireRouter.tsx)
 * - /engg/* -> (Future: EnggRouter.tsx)
 * 
 * This modular approach keeps routing organized and maintainable.
 */

interface AppRouterProps {
  showToast: (message: string, duration?: number) => void;
}

export function AppRouter({ showToast }: AppRouterProps) {
  console.log('[AppRouter.tsx] AppRouter component rendered');

  const navigate = useNavigate();

  return (
    <Routes>
      {/* ==================== TEMPORARY: MISC-ONLY MODE - START ==================== */}
      {/* 
        TEMPORARY RESTRICTION: Only /misc routes are accessible.
        All other routes redirect to /misc
        
        TO UNDO: Delete everything between the START and END markers,
        then uncomment the original routes below.
      */}

      {/* Login route - Still accessible */}
      <Route path="/login" element={<LoginPage />} />

      {/* Forgot Password route - Still accessible */}
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Company Registration route - Still accessible */}
      <Route path="/register-company" element={<CompanyRegistrationPage />} />

      {/* Default route - redirect to misc instead of dashboard */}
      <Route path="/" element={<Navigate to="/misc" replace />} />

      {/* Misc routes - delegated to MiscRouter (PRIMARY ACCESS) */}
      <Route path="/misc/*" element={<MiscRouter showToast={showToast} />} />

      {/* ALL OTHER ROUTES - Redirect to /misc */}
      <Route path="/dashboard" element={<Navigate to="/misc" replace />} />
      <Route path="/create-new-case" element={<Navigate to="/misc" replace />} />
      <Route path="/motor/*" element={<Navigate to="/misc" replace />} />
      <Route path="/accounts" element={<AccountsPage showToast={showToast} />} />
      <Route path="/accounts/billing" element={<BillingPage showToast={showToast} />} />
      <Route path="/marine" element={<Navigate to="/misc" replace />} />
      <Route path="/fire" element={<Navigate to="/misc" replace />} />
      <Route path="/engg" element={<Navigate to="/misc" replace />} />
      <Route path="/analytics" element={<Navigate to="/misc" replace />} />
      <Route path="/user-settings" element={<Navigate to="/misc" replace />} />
      <Route path="/Setting" element={<Navigate to="/misc" replace />} />
      <Route path="/update_profile" element={<Navigate to="/misc" replace />} />
      <Route path="/update-profile" element={<Navigate to="/misc" replace />} />
      <Route path="/user-profile" element={<Navigate to="/misc" replace />} />
      <Route path="/add-new-role" element={<Navigate to="/misc" replace />} />
      <Route path="/another_registration" element={<Navigate to="/misc" replace />} />
      <Route path="/master-data" element={<Navigate to="/misc" replace />} />
      <Route path="/letter-head/:reportRef" element={<Navigate to="/misc" replace />} />
      <Route path="/pi-dashboard" element={<Navigate to="/misc/pi-dashboard" replace />} />
      {/* Catch all - redirect to misc */}
      <Route path="*" element={<Navigate to="/misc" replace />} />

      {/* ==================== TEMPORARY: MISC-ONLY MODE - END ==================== */}

      {/* ==================== ORIGINAL ROUTES (COMMENTED OUT) ==================== */}
      {/* 
      ORIGINAL ROUTES - Uncomment these when removing the temporary restriction above
      
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/register-company" element={<CompanyRegistrationPage />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<DashboardPage showToast={showToast} />} />
      <Route path="/create-new-case" element={<CreateNewCasePage />} />
      <Route path="/motor/*" element={<MotorRouter showToast={showToast} />} />
      <Route path="/misc/*" element={<MiscRouter showToast={showToast} />} />
      <Route path="/accounts" element={<AccountsPage showToast={showToast} />} />
      <Route path="/accounts/billing" element={<BillingPage showToast={showToast} />} />
      <Route path="/marine" element={<PlaceholderPage moduleName="marine" />} />
      <Route path="/fire" element={<PlaceholderPage moduleName="fire" />} />
      <Route path="/engg" element={<PlaceholderPage moduleName="engg" />} />
      <Route path="/analytics" element={<PlaceholderPage moduleName="analytics" />} />
      <Route path="/user-settings" element={<UserSettingsPage />} />
      <Route path="/Setting" element={<UserSettingsPage />} />
      <Route path="/update_profile" element={<UpdateProfilePage />} />
      <Route path="/update-profile" element={<UpdateProfilePage />} />
      <Route path="/user-profile" element={<UserProfilePage />} />
      <Route path="/add-new-role" element={<AddNewRolePage />} />
      <Route path="/another_registration" element={<AddNewRolePage />} />
      <Route path="/master-data" element={<MasterDataPage />} />
      <Route path="/letter-head/:reportRef" element={<LetterHeadPage />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
      */}
      {/* ==================== END ORIGINAL ROUTES ==================== */}

      {/* aayush */}
      {/* <Route path="/pi-dashboard" element={<PiDashboard />} /> */}
    </Routes>
  );
}
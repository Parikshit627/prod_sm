import React, { useState, useEffect } from 'react';
import { BrowserRouter, useNavigate, useLocation } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store';
import { Header } from './components/layout/Header';
import { Toaster } from 'sonner@2.0.3';
import { toast } from 'sonner@2.0.3';
import { AppRouter } from './router/AppRouter';
import { useCompanyRegistrationInit } from './hooks/useCompanyRegistrationInit';

function AppContent() {
  console.log('[App.tsx] AppContent component rendered');
  const [currentTime, setCurrentTime] = useState(new Date());
  const navigate = useNavigate();
  const location = useLocation();

  // Initialize company registration data on app load
  useCompanyRegistrationInit();

  // Check if current route is photo wizard or photowizardView
  const isPhotoWizardRoute = location.pathname.startsWith('/misc/photo-wizard');
  const isPhotoWizardViewRoute = location.pathname.startsWith('/misc/photowizardView');
  const isAuthRoute = ['/login', '/forgot-password', '/register-company'].includes(location.pathname);
  const shouldHideHeader = isPhotoWizardRoute || isPhotoWizardViewRoute || isAuthRoute;
  
  console.log('[App.tsx] Current pathname:', location.pathname);
  console.log('[App.tsx] Is photo wizard route:', isPhotoWizardRoute);
  console.log('[App.tsx] Is photo wizard view route:', isPhotoWizardViewRoute);
  console.log('[App.tsx] Should hide header:', shouldHideHeader);

  // Update clock every second

  const showToast = (message: string, duration = 3000) => {
    console.log('[App.tsx] showToast called:', message);
    toast(message, { duration });
  };

  // Handle main tab changes (Dashboard, Motor, etc.)
  const handleMainTabChange = (tabName: string) => {
    console.log('[App.tsx] handleMainTabChange called:', tabName);

    // Check if we need to use external routing for Dashboard or Motor
    const currentHostname = window.location.hostname;
    console.log('[App.tsx] Current hostname:', currentHostname);

    // Handle Dashboard and Motor differently based on environment
    if (tabName === 'dashboard' || tabName === 'motor') {
      // On production domains, route to external URLs
      if (currentHostname === 'motosurvey.in' || currentHostname === 'www.motosurvey.in') {
        console.log('[App.tsx] Routing to motosurvey.in/insuretech/dashboard/');
        window.location.href = 'https://motosurvey.in/insuretech/dashboard/';
        return;
      } else if (currentHostname === 'surveymaster.in' || currentHostname === 'www.surveymaster.in') {
        console.log('[App.tsx] Routing to surveymaster.in/insuretech/dashboard/');
        window.location.href = 'https://surveymaster.in/insuretech/dashboard/';
        return;
      }
      // On localhost, use React Router
      console.log('[App.tsx] Localhost - using React Router navigation to /' + tabName);
      navigate(`/${tabName}`);
      return;
    }

    // Navigate to the appropriate route
    // Special case for misc - navigate to misc/dashboard
    if (tabName === 'misc') {
      console.log('[App.tsx] Navigating to /misc/dashboard');
      navigate('/misc/dashboard');
    } else {
      navigate(`/${tabName}`);
    }
  };

  // Get current route to determine active main tab
  const getCurrentMainTab = () => {
    const path = window.location.pathname;
    console.log('[App.tsx] getCurrentMainTab - current path:', path);
    if (path.startsWith('/motor')) return 'motor';
    if (path === '/dashboard' || path === '/') return 'dashboard';
    if (path === '/accounts' || path.startsWith('/accounts/')) return 'accounts';
    if (path === '/marine') return 'marine';
    if (path === '/fire') return 'fire';
    if (path === '/engg') return 'engg';
    if (path.startsWith('/misc/pi-dashboard') || path.startsWith('/pi-dashboard')) return 'pi';
    if (path.startsWith('/misc')) return 'misc';
    if (path === '/analytics') return 'analytics';
    return 'dashboard'; // default
  };

  return (
    <div className="min-h-screen bg-slate-100 print:bg-white print:min-h-0">
      {/* Conditionally render Header - hide on photo wizard route */}
      {!shouldHideHeader && (
        <Header
          currentTime={currentTime}
          activeMainTab={getCurrentMainTab()}
          onMainTabChange={handleMainTabChange}
        />
      )}

      <AppRouter showToast={showToast} />

      <div className="print:hidden">
        <Toaster />
      </div>
    </div>
  );
}

export default function App() {
  console.log('[App.tsx] App component rendered - Initializing Redux Provider');
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </Provider>
  );
}
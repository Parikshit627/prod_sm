import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BillingPage as BillingPageComponent } from '../components/accounts/BillingPage';

interface BillingPageProps {
    showToast: (message: string, duration?: number) => void;
}

export function BillingPage({ showToast }: BillingPageProps) {
    console.log('[BillingPage.tsx] Page component rendered');
    const navigate = useNavigate();

    const handleNavigate = (section: string) => {
        console.log('[BillingPage.tsx] handleNavigate called with section:', section);
        
        if (section === 'accounts' || section === 'account-dashboard') {
            console.log('[BillingPage.tsx] Navigating back to /accounts');
            navigate('/accounts');
        } else if (section === 'dashboard') {
            console.log('[BillingPage.tsx] Navigating to /dashboard');
            navigate('/dashboard');
        } else {
            console.log('[BillingPage.tsx] Navigating to /' + section);
            navigate('/' + section);
        }
    };
    
    return (
        <main className="pt-14">
            <BillingPageComponent onNavigate={handleNavigate} />
        </main>
    );
}
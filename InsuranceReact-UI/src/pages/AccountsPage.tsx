import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AccountDashboard } from '../components/accounts/AccountDashboard';

interface AccountsPageProps {
    showToast: (message: string, duration?: number) => void;
}

export function AccountsPage({ showToast }: AccountsPageProps) {
    console.log('[AccountsPage.tsx] Component rendered');
    const navigate = useNavigate();

    const handleNavigate = (section: string) => {
        console.log('[AccountsPage.tsx] handleNavigate called with section:', section);
        
        if (section === 'billing-page') {
            console.log('[AccountsPage.tsx] Navigating to /accounts/billing');
            navigate('/accounts/billing');
        } else if (section === 'dashboard') {
            console.log('[AccountsPage.tsx] Navigating to /dashboard');
            navigate('/dashboard');
        } else {
            console.log('[AccountsPage.tsx] Navigating to /' + section);
            navigate('/' + section);
        }
    };

    return (
        <main className="pt-14">
            <AccountDashboard onNavigate={handleNavigate} />
        </main>
    );
}
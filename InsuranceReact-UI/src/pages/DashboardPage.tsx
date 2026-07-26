import React from 'react';
import { Dashboard } from '../components/dashboards/Dashboard';

interface DashboardPageProps {
    showToast: (message: string, duration?: number) => void;
}

export function DashboardPage({ showToast }: DashboardPageProps) {
    console.log('[DashboardPage.tsx] Component rendered');
    return (
        <main className="pt-14">
            <Dashboard showToast={showToast} />
        </main>
    );
}
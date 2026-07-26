import React from 'react';
import { MotorDashboard } from '../components/dashboards/MotorDashboard';

interface MotorPageProps {
    showToast: (message: string, duration?: number) => void;
    onNavigateToCase: (caseData: any) => void;
}

export function MotorPage({ showToast, onNavigateToCase }: MotorPageProps) {
    console.log('[MotorPage.tsx] Component rendered');
    return (
        <main className="pt-14">
            <MotorDashboard
                showToast={showToast}
                onNavigateToCase={onNavigateToCase}
            />
        </main>
    );
}
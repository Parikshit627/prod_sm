import React from 'react';
import { useParams } from 'react-router-dom';
import { MotorSurveyPage } from './MotorSurveyPage';

interface MotorSurveyRouteProps {
    selectedCase: any;
    showToast: (message: string, duration?: number) => void;
    onBackToDashboard: () => void;
}

export function MotorSurveyRoute(props: MotorSurveyRouteProps) {
    const { refNo } = useParams<{ refNo: string }>();
    console.log('[MotorSurveyRoute.tsx] Component rendered with refNo:', refNo);

    return <MotorSurveyPage refNo={refNo || ''} {...props} />;
}
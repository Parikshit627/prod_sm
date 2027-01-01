import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import { ToastProvider } from './context/ToastContext';
import { SectionRegistryProvider } from './context/SectionRegistryContext';
import { SurveyProvider } from './context/SurveyContext';
import FireFieldSurvey from './FireFieldSurvey';
import type { Claim } from './types';
import { incrementStatusRefreshTrigger } from '../../../store/slices/miscIntimationSlice';

interface FireFieldSurveyPageProps {
  intimationGenId?: number;
  referenceNo?: string;
  readOnly?: boolean;
  reportOnly?: boolean;
}

export type FireFieldSurveyPageRef = import('./FireFieldSurvey').FireFieldSurveyRef;

const formatDate = (value?: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

export const FireFieldSurveyPage = React.forwardRef<FireFieldSurveyPageRef, FireFieldSurveyPageProps>(
  function FireFieldSurveyPage({ intimationGenId, referenceNo, readOnly, reportOnly = false }, ref) {
  const dispatch = useDispatch();
  const intimation = useSelector((state: any) => state.miscIntimation?.cattleIntimationDetails);

  const claim = useMemo<Claim>(() => ({
    claimRefNo: intimation?.claimNo || referenceNo || '',
    insuredName: intimation?.insuredName || '',
    policyNo: intimation?.policyNo || '',
    sumInsured: intimation?.estimatedAmount || 0,
    occupancy: intimation?.assetDetail || '',
    perilDeclared: 'Fire',
    addOnsOpted: '',
    dateOfLoss: formatDate(intimation?.dateLoss),
    dateOfIntimation: formatDate(intimation?.dateIntimation),
  }), [intimation, referenceNo]);

  return (
    <ToastProvider>
      <SectionRegistryProvider>
        <SurveyProvider
          intimationGenId={intimationGenId}
          referenceNo={referenceNo}
          claim={claim}
          readOnly={readOnly}
          onSaved={() => dispatch(incrementStatusRefreshTrigger())}
        >
          <FireFieldSurvey
            ref={ref as any}
            intimationGenId={intimationGenId}
            referenceNo={referenceNo}
            readOnly={readOnly}
            reportOnly={reportOnly}
          />
        </SurveyProvider>
      </SectionRegistryProvider>
    </ToastProvider>
  );
});

export default FireFieldSurveyPage;


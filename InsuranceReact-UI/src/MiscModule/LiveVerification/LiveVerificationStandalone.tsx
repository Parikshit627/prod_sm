import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { LiveVerificationTab } from './LiveVerificationTab';

/**
 * Standalone Live Verification view used by non-React survey flows
 * (for example the Angular Motor survey wizard) through an iframe.
 * Query params: claimType, claimId, referenceNo (auth params are hydrated
 * into localStorage by hydrateAuthFromUrl before routing).
 */
export default function LiveVerificationStandalone() {
  const [searchParams] = useSearchParams();
  const rawClaimId =
    searchParams.get('claimId') ||
    searchParams.get('insuranceClaimId') ||
    searchParams.get('cattleIntimationGenId') ||
    searchParams.get('InspectionGenId');
  const parsedClaimId = rawClaimId ? Number(rawClaimId) : undefined;
  const claimId =
    parsedClaimId !== undefined && Number.isFinite(parsedClaimId) ? parsedClaimId : undefined;
  const rawReferenceNo = searchParams.get('referenceNo') || '';
  let referenceNo = rawReferenceNo;
  try {
    referenceNo = decodeURIComponent(rawReferenceNo);
  } catch {
    referenceNo = rawReferenceNo;
  }
  const claimType = (searchParams.get('claimType') || 'CATTLE').toUpperCase();

  return (
    <div className="h-screen w-full overflow-hidden bg-[#f5f7fa]">
      <LiveVerificationTab
        cattleIntimationGenId={claimId}
        referenceNo={referenceNo}
        claimType={claimType}
      />
    </div>
  );
}

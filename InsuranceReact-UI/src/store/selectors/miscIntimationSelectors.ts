import { RootState } from '../store';

console.log('[miscIntimationSelectors] Misc Intimation selectors loaded');

/**
 * Select the full cattle intimation details
 */
export const selectCattleIntimationDetails = (state: RootState) => {
  console.log('[miscIntimationSelectors] selectCattleIntimationDetails called');
  return state.miscIntimation.cattleIntimationDetails;
};

/**
 * Select the selected deputing office data
 */
export const selectSelectedDeputingOffice = (state: RootState) => {
  console.log('[miscIntimationSelectors] selectSelectedDeputingOffice called');
  const selectedDeputingOffice = state.miscIntimation.selectedDeputingOffice;
  if (selectedDeputingOffice) {
    console.log('[miscIntimationSelectors] Selected Deputing Office - Complete Data:');
    console.log('[miscIntimationSelectors]   - SR:', selectedDeputingOffice.sr);
    console.log('[miscIntimationSelectors]   - Office Code:', selectedDeputingOffice.office_code);
    console.log('[miscIntimationSelectors]   - Office Name:', selectedDeputingOffice.office_name);
    console.log('[miscIntimationSelectors]   - Address:', selectedDeputingOffice.address);
    console.log('[miscIntimationSelectors]   - City:', selectedDeputingOffice.city);
    console.log('[miscIntimationSelectors]   - State:', selectedDeputingOffice.state);
    console.log('[miscIntimationSelectors]   - State Code:', selectedDeputingOffice.state_code);
    console.log('[miscIntimationSelectors]   - Pincode:', selectedDeputingOffice.pincode);
    console.log('[miscIntimationSelectors]   - GSTN:', selectedDeputingOffice.gstn);
    console.log('[miscIntimationSelectors]   - Insurer Abbreviation:', selectedDeputingOffice.insurer_abbreviation);
    console.log('[miscIntimationSelectors]   - Insurer Name:', selectedDeputingOffice.insurer_name);
    console.log('[miscIntimationSelectors] Full object:', JSON.stringify(selectedDeputingOffice, null, 2));
  } else {
    console.log('[miscIntimationSelectors] No deputing office selected');
  }
  return selectedDeputingOffice;
};

/**
 * Select the reference number from cattle intimation metadata
 */
export const selectReferenceNo = (state: RootState) => {
  console.log('[miscIntimationSelectors] selectReferenceNo called');
  const refNo = state.miscIntimation.cattleIntimationDetails?.metaData?.referenceNo;
  console.log('[miscIntimationSelectors] Reference No:', refNo);
  return refNo;
};

/**
 * Select the cattle intimation gen ID from metadata
 */
export const selectCattleIntimationGenIdFromMisc = (state: RootState) => {
  console.log('[miscIntimationSelectors] selectCattleIntimationGenIdFromMisc called');
  const genId = state.miscIntimation.cattleIntimationDetails?.metaData?.cattleIntimationGenId;
  console.log('[miscIntimationSelectors] Cattle Intimation Gen ID:', genId);
  return genId;
};

/**
 * Select the company gen ID from metadata
 */
export const selectCompanyGenId = (state: RootState) => {
  console.log('[miscIntimationSelectors] selectCompanyGenId called');
  const companyId = state.miscIntimation.cattleIntimationDetails?.metaData?.companyGenId;
  console.log('[miscIntimationSelectors] Company Gen ID:', companyId);
  return companyId;
};

/**
 * Select the asset detail (vehicle number)
 */
export const selectAssetDetail = (state: RootState) => {
  console.log('[miscIntimationSelectors] selectAssetDetail called');
  const assetDetail = state.miscIntimation.cattleIntimationDetails?.assetDetail;
  console.log('[miscIntimationSelectors] Asset Detail:', assetDetail);
  return assetDetail;
};

/**
 * Select loading state
 */
export const selectMiscIntimationLoading = (state: RootState) => {
  console.log('[miscIntimationSelectors] selectMiscIntimationLoading called');
  return state.miscIntimation.isLoading;
};

/**
 * Select error state
 */
export const selectMiscIntimationError = (state: RootState) => {
  console.log('[miscIntimationSelectors] selectMiscIntimationError called');
  return state.miscIntimation.error;
};

/**
 * Select and format policy period from policyStart and policyEnd
 * Converts ISO date format (2020-12-10T18:30:00.000Z) to DD/MM/YYYY format
 * Returns formatted string like "22/02/2024 to 21/02/2025"
 */
export const selectPolicyPeriod = (state: RootState): string => {
  console.log('[miscIntimationSelectors] selectPolicyPeriod called');
  
  const cattleIntimationDetails = state.miscIntimation.cattleIntimationDetails;
  
  if (!cattleIntimationDetails?.policyStart || !cattleIntimationDetails?.policyEnd) {
    console.log('[miscIntimationSelectors] Policy dates not available');
    return '';
  }
  
  // Helper function to format ISO date to DD/MM/YYYY
  const formatDate = (isoDate: string): string => {
    try {
      const date = new Date(isoDate);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('[miscIntimationSelectors] Error formatting date:', error);
      return '';
    }
  };
  
  const formattedStart = formatDate(cattleIntimationDetails.policyStart);
  const formattedEnd = formatDate(cattleIntimationDetails.policyEnd);
  
  const policyPeriod = `${formattedStart} to ${formattedEnd}`;
  
  console.log('[miscIntimationSelectors] Policy Start:', cattleIntimationDetails.policyStart, '→', formattedStart);
  console.log('[miscIntimationSelectors] Policy End:', cattleIntimationDetails.policyEnd, '→', formattedEnd);
  console.log('[miscIntimationSelectors] Policy Period:', policyPeriod);
  
  return policyPeriod;
};

/**
 * Select and format date of loss
 * Converts ISO date format (2020-12-10T18:30:00.000Z) to "DD/MM/YYYY at HH:MM AM/PM" format
 * Returns formatted string like "25/12/2024 at 03:00 PM"
 */
export const selectFormattedDateOfLoss = (state: RootState): string => {
  console.log('[miscIntimationSelectors] selectFormattedDateOfLoss called');
  
  const cattleIntimationDetails = state.miscIntimation.cattleIntimationDetails;
  
  if (!cattleIntimationDetails?.dateLoss) {
    console.log('[miscIntimationSelectors] Date of loss not available');
    return '';
  }
  
  try {
    const date = new Date(cattleIntimationDetails.dateLoss);
    
    // Format date as DD/MM/YYYY
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    
    // Format time as HH:MM AM/PM
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    const formattedHours = String(hours).padStart(2, '0');
    
    const formattedDateTime = `${day}/${month}/${year} at ${formattedHours}:${minutes} ${ampm}`;
    
    console.log('[miscIntimationSelectors] Date of Loss:', cattleIntimationDetails.dateLoss, '→', formattedDateTime);
    
    return formattedDateTime;
  } catch (error) {
    console.error('[miscIntimationSelectors] Error formatting date of loss:', error);
    return '';
  }
};

/**
 * Select and format date of intimation
 * Converts ISO date format (2026-01-15T18:30:00.000+00:00) to DD/MM/YYYY format
 * Returns formatted string like "15/01/2026"
 */
export const selectFormattedDateOfIntimation = (state: RootState): string => {
  console.log('[miscIntimationSelectors] selectFormattedDateOfIntimation called');
  
  const cattleIntimationDetails = state.miscIntimation.cattleIntimationDetails;
  
  if (!cattleIntimationDetails?.dateIntimation) {
    console.log('[miscIntimationSelectors] Date of intimation not available');
    return '';
  }
  
  try {
    const date = new Date(cattleIntimationDetails.dateIntimation);
    
    // Format date as DD/MM/YYYY
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    
    const formattedDate = `${day}/${month}/${year}`;
    
    console.log('[miscIntimationSelectors] Date of Intimation:', cattleIntimationDetails.dateIntimation, '→', formattedDate);
    
    return formattedDate;
  } catch (error) {
    console.error('[miscIntimationSelectors] Error formatting date of intimation:', error);
    return '';
  }
};

/**
 * Select and determine if policy is active
 * Checks if date of loss falls within the policy period (policyStart to policyEnd)
 * Returns "Yes" if active, "No" if not active, or "" if insufficient data
 */
export const selectIsPolicyActive = (state: RootState): string => {
  console.log('[miscIntimationSelectors] selectIsPolicyActive called');
  
  const cattleIntimationDetails = state.miscIntimation.cattleIntimationDetails;
  
  // Check if we have all required dates
  if (!cattleIntimationDetails?.dateLoss || !cattleIntimationDetails?.policyStart || !cattleIntimationDetails?.policyEnd) {
    console.log('[miscIntimationSelectors] Missing required dates for policy active check');
    console.log('[miscIntimationSelectors] Date of Loss:', cattleIntimationDetails?.dateLoss);
    console.log('[miscIntimationSelectors] Policy Start:', cattleIntimationDetails?.policyStart);
    console.log('[miscIntimationSelectors] Policy End:', cattleIntimationDetails?.policyEnd);
    return '';
  }
  
  try {
    // Parse all dates
    const lossDate = new Date(cattleIntimationDetails.dateLoss);
    const startDate = new Date(cattleIntimationDetails.policyStart);
    const endDate = new Date(cattleIntimationDetails.policyEnd);
    
    console.log('[miscIntimationSelectors] Parsed dates:');
    console.log('[miscIntimationSelectors]   Loss Date:', lossDate.toISOString());
    console.log('[miscIntimationSelectors]   Start Date:', startDate.toISOString());
    console.log('[miscIntimationSelectors]   End Date:', endDate.toISOString());
    
    // Check if loss date is within policy period
    const isActive = lossDate >= startDate && lossDate <= endDate;
    
    const result = isActive ? 'Yes' : 'No';
    
    console.log('[miscIntimationSelectors] Policy Active Status:', result);
    console.log('[miscIntimationSelectors]   Loss date >= Start date?', lossDate >= startDate);
    console.log('[miscIntimationSelectors]   Loss date <= End date?', lossDate <= endDate);
    
    return result;
  } catch (error) {
    console.error('[miscIntimationSelectors] Error determining policy active status:', error);
    return '';
  }
};
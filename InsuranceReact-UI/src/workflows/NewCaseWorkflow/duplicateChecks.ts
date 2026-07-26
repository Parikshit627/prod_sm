/**
 * NewCaseWorkflow - Duplicate Check Logic
 * Handles duplicate vehicle/DOL check and duplicate claim number validation
 */

import { apiService } from '../../services/api-service';
import { cleanVehicleNumber, formatDateForAPI, isVehicleNumberValid } from './formHelpers';
import { ValidationErrors } from './types';

/**
 * Check for duplicate vehicle number and date of loss
 * Based on Angular code lines 236-272
 * 
 * Logic:
 * - Only check if vehicle number >= 8 chars (after removing dashes) AND date of loss is filled
 * - Format date as YYYY-M-D (no leading zeros)
 * - If CONFLICT response, set errors on both asset and dateOfloss fields
 * - If OK response, clear errors
 */
export const checkDuplicateVehicleAndDOL = async (
  vehicleNo: string,
  dateOfloss: string,
  setErrors: (errors: ValidationErrors) => void
): Promise<{ isDuplicate: boolean; message: string }> => {
  console.log('[duplicateChecks] checkDuplicateVehicleAndDOL called');
  console.log('[duplicateChecks] Vehicle No:', vehicleNo);
  console.log('[duplicateChecks] Date of Loss:', dateOfloss);

  // Validate inputs
  if (!vehicleNo || !dateOfloss) {
    console.log('[duplicateChecks] Missing vehicle number or date of loss, skipping check');
    return { isDuplicate: false, message: '' };
  }

  // Check vehicle number length (must be >= 8 after cleaning)
  if (!isVehicleNumberValid(vehicleNo)) {
    console.log('[duplicateChecks] Vehicle number too short (< 8 chars), skipping check');
    return { isDuplicate: false, message: '' };
  }

  try {
    // Don't clean the vehicle number - send it as-is
    // Angular comment line 245: "// vehicleNo = vehicleNo.replace(/-/g, '').trim();" (commented out)
    
    // Format date for API (YYYY-M-D format without leading zeros)
    const date = new Date(dateOfloss);
    const formattedDol = formatDateForAPI(date);
    
    console.log('[duplicateChecks] Calling API with params:', { vehicleNo, dol: formattedDol });

    const response = await apiService.Duplicate_Check_DOL_VehicleNo({
      vehicleNo: vehicleNo,
      dol: formattedDol,
    });

    console.log('[duplicateChecks] API response:', response);

    if (response.httpStatus === 'CONFLICT') {
      console.log('[duplicateChecks] Duplicate found:', response.message);
      
      // Set errors on both fields
      setErrors({
        asset: response.message,
        dateOfloss: response.message,
      });

      return { isDuplicate: true, message: response.message };
    } else {
      console.log('[duplicateChecks] No duplicate found');
      
      // Clear errors
      setErrors({
        asset: undefined,
        dateOfloss: undefined,
      });

      return { isDuplicate: false, message: '' };
    }
  } catch (error) {
    console.error('[duplicateChecks] API error:', error);
    return { isDuplicate: false, message: 'Unable to check duplicate. Please try again.' };
  }
};

/**
 * Async validator for claim number duplication
 * Based on Angular code lines 806-821
 * 
 * Logic:
 * - Check on blur event
 * - If CONFLICT, return error message
 * - If OK or error, return null (no error)
 */
export const checkDuplicateClaimNumber = async (
  claimNo: string
): Promise<{ isValid: boolean; error?: string }> => {
  console.log('[duplicateChecks] checkDuplicateClaimNumber called with claimNo:', claimNo);

  // Skip if empty
  if (!claimNo) {
    console.log('[duplicateChecks] Claim number empty, skipping check');
    return { isValid: true };
  }

  try {
    console.log('[duplicateChecks] Calling API to check duplicate claim number');
    
    const response = await apiService.checkDuplicateBasicDetails({
      claimNo: claimNo,
    });

    console.log('[duplicateChecks] API response:', response);

    if (response.httpStatus === 'CONFLICT') {
      console.log('[duplicateChecks] Duplicate claim number found:', response.message);
      return { isValid: false, error: response.message };
    } else {
      console.log('[duplicateChecks] Claim number is unique');
      return { isValid: true };
    }
  } catch (error) {
    console.error('[duplicateChecks] API error:', error);
    // On error, don't block the form - return as valid
    return { isValid: true };
  }
};

console.log('[NewCaseWorkflow/duplicateChecks] Duplicate check functions loaded');

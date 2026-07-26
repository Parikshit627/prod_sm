/**
 * NewCaseWorkflow - Date Validation Logic
 * Handles all date-related validations and calculations
 */

import { calculatePolicyEndDate } from './formHelpers';
import { DateValidationFlags } from './types';

/**
 * Validate Date of Intimation
 * Based on Angular code lines 294-307
 * 
 * Rule: Date of Intimation must be >= Date of Loss
 */
export const validateDateOfIntimation = (
  dateOfIntimation: string,
  dateOfLoss: string
): { isValid: boolean; error?: string } => {
  console.log('[dateValidation] validateDateOfIntimation called');
  console.log('[dateValidation] Date of Intimation:', dateOfIntimation);
  console.log('[dateValidation] Date of Loss:', dateOfLoss);

  if (!dateOfIntimation || !dateOfLoss) {
    console.log('[dateValidation] Missing dates, validation passed');
    return { isValid: true };
  }

  const intimationDate = new Date(dateOfIntimation);
  const lossDate = new Date(dateOfLoss);

  if (intimationDate < lossDate) {
    console.log('[dateValidation] Date of Intimation is before Date of Loss - INVALID');
    return { isValid: false, error: 'Date of Intimation must be after Date of Loss.' };
  }

  console.log('[dateValidation] Date of Intimation validation passed');
  return { isValid: true };
};

/**
 * Validate Date of Loss
 * Based on Angular code lines 309-324
 * 
 * Rule: Date of Loss must be within Policy Period (between start and end dates)
 */
export const validateDateOfLoss = (
  dateOfLoss: string,
  policyStartDate: string,
  policyEndDate: string
): { isValid: boolean; error?: string } => {
  console.log('[dateValidation] validateDateOfLoss called');
  console.log('[dateValidation] Date of Loss:', dateOfLoss);
  console.log('[dateValidation] Policy Start:', policyStartDate);
  console.log('[dateValidation] Policy End:', policyEndDate);

  if (!policyStartDate || !policyEndDate || !dateOfLoss) {
    console.log('[dateValidation] Missing dates, validation passed');
    return { isValid: true };
  }

  const lossDate = new Date(dateOfLoss);
  const start = new Date(policyStartDate);
  const end = new Date(policyEndDate);

  if (lossDate < start || lossDate > end) {
    console.log('[dateValidation] Date of Loss is outside policy period - INVALID');
    return { isValid: false, error: 'Date of loss is outside the policy period.' };
  }

  console.log('[dateValidation] Date of Loss validation passed');
  return { isValid: true };
};

/**
 * Validate Policy End Date
 * Based on Angular code lines 330-344
 * 
 * Rule: Policy End Date must be within 1 year of Policy Start Date
 * Max End Date = Start Date + 1 year - 1 day + 23:59:59
 */
export const validatePolicyEndDate = (
  policyStartDate: string,
  policyEndDate: string
): { isValid: boolean; error?: string } => {
  console.log('[dateValidation] validatePolicyEndDate called');
  console.log('[dateValidation] Policy Start:', policyStartDate);
  console.log('[dateValidation] Policy End:', policyEndDate);

  if (!policyStartDate || !policyEndDate) {
    console.log('[dateValidation] Missing dates, validation passed');
    return { isValid: true };
  }

  const startDate = new Date(policyStartDate);
  const endDate = new Date(policyEndDate);
  
  const maxEndDate = calculatePolicyEndDate(startDate);

  console.log('[dateValidation] Max End Date:', maxEndDate);
  console.log('[dateValidation] Provided End Date:', endDate);

  if (endDate > maxEndDate) {
    console.log('[dateValidation] Policy End Date exceeds 1 year - INVALID');
    return { isValid: false, error: 'Policy valid for one year only.' };
  }

  console.log('[dateValidation] Policy End Date validation passed');
  return { isValid: true };
};

/**
 * Check if Date of Loss is within 7 days of policy start or end
 * Based on Angular code lines 346-368
 * 
 * Shows warning flags (not errors) if:
 * - Loss date is within 7 days after policy start
 * - Loss date is within 7 days before policy end
 */
export const check7DayFlags = (
  dateOfLoss: string,
  policyStartDate: string,
  policyEndDate: string
): DateValidationFlags => {
  console.log('[dateValidation] check7DayFlags called');
  console.log('[dateValidation] Date of Loss:', dateOfLoss);
  console.log('[dateValidation] Policy Start:', policyStartDate);
  console.log('[dateValidation] Policy End:', policyEndDate);

  const flags: DateValidationFlags = {
    isWithinStart7Days: false,
    isWithinEnd7Days: false,
  };

  if (!dateOfLoss || !policyStartDate || !policyEndDate) {
    console.log('[dateValidation] Missing dates, returning default flags');
    return flags;
  }

  const lossDate = new Date(dateOfLoss);
  const start = new Date(policyStartDate);
  const end = new Date(policyEndDate);

  // Calculate 7 days after policy start
  const startPlus7Days = new Date(start);
  startPlus7Days.setDate(start.getDate() + 7);

  // Calculate 7 days before policy end
  const endMinus7Days = new Date(end);
  endMinus7Days.setDate(end.getDate() - 7);

  // Check if loss date is within 7 days of start
  flags.isWithinStart7Days = lossDate >= start && lossDate <= startPlus7Days;
  
  // Check if loss date is within 7 days of end
  flags.isWithinEnd7Days = lossDate >= endMinus7Days && lossDate <= end;

  console.log('[dateValidation] 7-day flags:', flags);

  return flags;
};

/**
 * Calculate and format policy end date from start date
 * Based on Angular code lines 380-393
 * 
 * When user sets policy start date:
 * - Auto-calculate end date = start + 1 year - 1 day
 * - Set time to 23:59:59
 */
export const handlePolicyStartDateChange = (
  startDateString: string
): { endDate: Date; displayEndDate: string } => {
  console.log('[dateValidation] handlePolicyStartDateChange called with:', startDateString);

  const startDate = new Date(startDateString);
  const endDate = calculatePolicyEndDate(startDate);

  // Format for display (YYYY-MM-DD for input[type="date"])
  const displayEndDate = endDate.toISOString().split('T')[0];

  console.log('[dateValidation] Calculated end date:', endDate);
  console.log('[dateValidation] Display format:', displayEndDate);

  return { endDate, displayEndDate };
};

/**
 * Get max date for Date of Intimation field
 * Rule: Date of Intimation cannot be in the future (max = today)
 */
export const getMaxIntimationDate = (): string => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

/**
 * Get max date for Date of Loss field
 * Rule: Date of Loss cannot be after Date of Intimation
 * If no intimation date set, max = today
 */
export const getMaxLossDate = (dateOfIntimation: string): string => {
  if (dateOfIntimation) {
    return dateOfIntimation;
  }
  return getMaxIntimationDate();
};

console.log('[NewCaseWorkflow/dateValidation] Date validation functions loaded');

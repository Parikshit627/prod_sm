/**
 * NewCaseWorkflow - Form Submission Logic
 * Handles form submission and reset
 */

import { apiService } from '../../services/api-service';
import { FormData } from './types';

/**
 * Submit form data to API
 * Based on Angular code lines 642-665
 * 
 * Logic:
 * - Validate form is valid before submission
 * - Add createdBy and companyGenId from localStorage
 * - Call API to save basic details
 * - Return success/error response
 */
export const submitBasicDetails = async (
  formData: FormData,
  createdBy: string,
  companyGenId: string
): Promise<{ success: boolean; message: string }> => {
  console.log('[formSubmission] submitBasicDetails called');
  console.log('[formSubmission] Form data:', formData);
  console.log('[formSubmission] Created by:', createdBy);
  console.log('[formSubmission] Company Gen ID:', companyGenId);

  try {
    // Prepare payload with additional fields
    const payload = {
      ...formData,
      createdBy,
      companyGenId,
      address: '', // Empty address field as per Angular code line 100
    };

    console.log('[formSubmission] API payload:', payload);

    const response = await apiService.Basic_save_Details(payload);

    console.log('[formSubmission] API response:', response);

    if (response.httpStatus === 'OK') {
      console.log('[formSubmission] Form submitted successfully');
      return { success: true, message: 'Data saved successfully.' };
    } else {
      console.log('[formSubmission] Form submission failed');
      return { success: false, message: 'Failed to save data. Please try again.' };
    }
  } catch (error: any) {
    console.error('[formSubmission] API error:', error);
    return { 
      success: false, 
      message: error.response?.data?.message || 'Something went wrong with the API call.' 
    };
  }
};

/**
 * Validate form before submission
 * Based on Angular code lines 662-664
 * 
 * Logic:
 * - Check if all required fields are filled
 * - Return validation result
 */
export const validateFormForSubmission = (
  formData: FormData
): { isValid: boolean; message?: string } => {
  console.log('[formSubmission] validateFormForSubmission called');
  console.log('[formSubmission] Form data:', formData);

  // Required fields based on Angular form validators
  const requiredFields = {
    surveyType: formData.surveyType,
    dateOfIntimation: formData.dateOfIntimation,
    dateOfloss: formData.dateOfloss,
    timeOfloss: formData.timeOfloss,
    insurerAbbreviation: formData.insurerAbbreviation,
    insurerName: formData.insurerName,
    surveyLocationName: formData.surveyLocationName,
    branch: formData.branch,
    surveyor: formData.surveyor,
    surveyorEmail: formData.surveyorEmail,
    assistantEmail: formData.assistantEmail,
    claimNo: formData.claimNo,
  };

  console.log('[formSubmission] Checking required fields:', requiredFields);

  // Check if any required field is empty
  for (const [field, value] of Object.entries(requiredFields)) {
    if (!value || value.trim() === '') {
      console.log('[formSubmission] Missing required field:', field);
      return { 
        isValid: false, 
        message: 'Please fill all required fields correctly.' 
      };
    }
  }

  console.log('[formSubmission] All required fields filled');
  return { isValid: true };
};

/**
 * Reset form state
 * Based on Angular code lines 689-705
 * 
 * Logic:
 * - Reset all form fields
 * - Clear all arrays (insurers, offices, workshops)
 * - Reset flags
 * - Optionally reload page after delay (Angular does this)
 */
export const resetFormState = (): {
  shouldReload: boolean;
  reloadDelay: number;
} => {
  console.log('[formSubmission] resetFormState called');

  // Return information about reload behavior
  // Angular reloads the page after 1500ms (lines 691-693)
  return {
    shouldReload: true,
    reloadDelay: 1500,
  };
};

console.log('[NewCaseWorkflow/formSubmission] Form submission functions loaded');

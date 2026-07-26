/**
 * Dummy Data for AboutPolicyPage Component
 * 
 * This file contains sample data for the About Policy page in the Survey Report.
 */

// Import the type from the helper file
import { AboutPolicyFieldData } from '../MiscModule/helperFunction/preliminaryStageHelpers';

// Export the type for convenience
export type { AboutPolicyFieldData };

/**
 * Default About Policy Page Data
 */
export const aboutPolicyFieldData: AboutPolicyFieldData = {
  // Header Section
  'policy-number': '',
  'active-status': 'tocheck',
  'close-proximity': 'tocheck',
  'vb-64': 'tocheck',

  // Insurer Details
  'insurer-name': '',
  'insurer-address': '',

  // Insured Details
  'insured-name': '',
  'insured-address': '',

  // Policy Details Section 1
  'policy-date': '',
  'policy-time': '',
  'policy-period': '',
  'date-loss': '',
  'time-loss': '',
  'place-loss': '',

  // Policy Details Section 2
  'sum-insured': '',
  'excess': '',
  'cattle-tag-no': '',
  'cattle-status': '',
  'cattle-name': '',
  'cattle-breed': '',
  'cattle-age': '',
  'cattle-colour': '',
  'cattle-photo': '',

  // About Policy Section
  'details-from-policy': '',
  'details-from-health-cert': '',
  'terms-conditions-applicability': '',

  // Comments Section
  'about-policy-comment': ''
};

/**
 * Creates custom about policy data by merging with defaults
 * @param customData - Partial about policy data to override defaults
 * @returns Complete AboutPolicyFieldData object
 */
export function createAboutPolicyData(
  customData: Partial<AboutPolicyFieldData> = {}
): AboutPolicyFieldData {
  return {
    ...aboutPolicyFieldData,
    ...customData
  };
}

/**
 * Creates empty about policy data structure
 * Useful for initializing new forms
 */
export function createEmptyAboutPolicyData(): AboutPolicyFieldData {
  return {
    'policy-number': '',
    'active-status': 'tocheck',
    'close-proximity': 'tocheck',
    'vb-64': 'tocheck',
    'insurer-name': '',
    'insurer-address': '',
    'insured-name': '',
    'insured-address': '',
    'policy-date': '',
    'policy-time': '',
    'policy-period': '',
    'date-loss': '',
    'time-loss': '',
    'place-loss': '',
    'sum-insured': '',
    'excess': '',
    'cattle-tag-no': '',
    'cattle-status': '',
    'cattle-name': '',
    'cattle-breed': '',
    'cattle-age': '',
    'cattle-colour': '',
    'cattle-photo': '',
    'details-from-policy': '',
    'details-from-health-cert': '',
    'terms-conditions-applicability': '',
    'about-policy-comment': ''
  };
}

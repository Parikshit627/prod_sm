
export interface AboutClaimFieldData {
  // Header Section
  'report-title': string;

  // Policy Information Table
  'policy-no': string;
  'claim-no': string;
  'period': string;
  'sum-insured': string;
  'endorsement': string;
  'relevant-si': string;

  // Insurance Details Section
  'deputing-office': string;
  'deputing-office-address': string;
  'underwriting-office': string;
  'policy-holder': string;
  'policy-holder-address': string;
  'policy-type': string;
  'finance': string;
  'subject-matter': string;
  'claimant': string;

  // Additional Info Box
  'additional-box-1': string;

  // Loss & Survey Details Section
  'loss-revealed-date': string;
  'actual-time-loss': string;
  'place-loss': string;
  'person-loss': string;
  'intimation-received': string;
  'survey-conducted': string;
  'representative-survey': string;
  'location-loss': string;
  'nature-loss': string;

  // Notes Box
  'notes-box-1': string;
}

// ==================== DEFAULT SAMPLE DATA ====================

/**
 * Default About Claim Page Data - Buffalo Insurance Scenario
 */
export const aboutClaimFieldData: AboutClaimFieldData = {
  // Header Section
  'report-title': 'Misc. (Cattle) SURVEY-REPORT',

  // Policy Information Table
  'policy-no': '340100-2124-10000032',
  'claim-no': '5555555555',
  'period': '25/05/2024 to 24/05/2025',
  'sum-insured': '₹ 14,00,00,000.00',
  'endorsement': 'As per policy',
  'relevant-si': '₹ 1,00,00,000.00',

  // Insurance Details Section
  'deputing-office': '',
  'deputing-office-address': '',
  'underwriting-office': '',
  'policy-holder': '',
  'policy-holder-address': '',
  'policy-type': '',
  'finance': '',
  'subject-matter': '',
  'claimant': '',

  // Additional Info Box
  'additional-box-1': '',

  // Loss & Survey Details Section
  'loss-revealed-date': '',
  'actual-time-loss': '',
  'place-loss': '',
  'person-loss': '',
  'intimation-received': '',
  'survey-conducted': '',
  'representative-survey': '',
  'location-loss': '',
  'nature-loss': '',

  // Notes Box
  'notes-box-1': '• While survey location & \'Subject-Matter\' insured found same as written in the policy wordings.\n• Prima-Facie, \'Peril\' causing the \'Loss\' found covered in the issued insurance policy.\n• Policy conditions, warranties & clauses observed keenly and considered for our assessment\n• Mandatory 6 P\'s Checked ; (Policy, Period, Property, Person, Place & Premium)',
};

// ==================== ALTERNATE SCENARIOS ====================

/**
 * Cow Insurance Claim - Disease Death Scenario
 */
export const cowDiseaseClaimData: AboutClaimFieldData = {
  'report-title': '',

  'policy-no': '',
  'claim-no': '',
  'period': '',
  'sum-insured': '',
  'endorsement': '',
  'relevant-si': '',

  'deputing-office': '',
  'deputing-office-address': '',
  'underwriting-office': '',
  'policy-holder': '',
  'policy-holder-address': '',
  'policy-type': '',
  'finance': '',
  'subject-matter': '',
  'claimant': '',

  'additional-box-1': '',

  'loss-revealed-date': '',
  'actual-time-loss': '',
  'place-loss': '',
  'person-loss': '',
  'intimation-received': '',
  'survey-conducted': '',
  'representative-survey': '',
  'location-loss': '',
  'nature-loss': '',

  'notes-box-1': '',
};

/**
 * Goat Insurance Claim - Accident Scenario
 */
export const goatAccidentClaimData: AboutClaimFieldData = {
  'report-title': '',

  'policy-no': '',
  'claim-no': '',
  'period': '',
  'sum-insured': '',
  'endorsement': '',
  'relevant-si': '',

  'deputing-office': '',
  'deputing-office-address': '',
  'underwriting-office': '',
  'policy-holder': '',
  'policy-holder-address': '',
  'policy-type': '',
  'finance': '',
  'subject-matter': '',
  'claimant': '',

  'additional-box-1': '',

  'loss-revealed-date': '',
  'actual-time-loss': '',
  'place-loss': '',
  'person-loss': '',
  'intimation-received': '',
  'survey-conducted': '',
  'representative-survey': '',
  'location-loss': '',
  'nature-loss': '',

  'notes-box-1': '',
};

/**
 * Cattle Insurance - Multiple Animals Scenario
 */
export const multipleAnimalsClaimData: AboutClaimFieldData = {
  'report-title': '',

  'policy-no': '',
  'claim-no': '',
  'period': '',
  'sum-insured': '',
  'endorsement': '',
  'relevant-si': '',

  'deputing-office': '',
  'deputing-office-address': '',
  'underwriting-office': '',
  'policy-holder': '',
  'policy-holder-address': '',
  'policy-type': '',
  'finance': '',
  'subject-matter': '',
  'claimant': '',

  'additional-box-1': '',

  'loss-revealed-date': '',
  'actual-time-loss': '',
  'place-loss': '',
  'person-loss': '',
  'intimation-received': '',
  'survey-conducted': '',
  'representative-survey': '',
  'location-loss': '',
  'nature-loss': '',

  'notes-box-1': '• Comprehensive survey conducted covering all three deceased animals\n• Ear tags verified for all animals; identity confirmed with farm records\n• Veterinary doctor\'s preliminary report indicates possible disease outbreak\n• Samples sent to veterinary laboratory for detailed pathology examination\n• Policy conditions for bulk coverage reviewed; loss appears to be covered\n• Farm biosecurity measures and vaccination records examined',
};

// ==================== HELPER FUNCTIONS ====================

/**
 * Create custom About Claim data by merging with default data
 * @param customData - Partial field data to override defaults
 * @returns Complete AboutClaimFieldData object
 */
export const createAboutClaimData = (
  customData: Partial<AboutClaimFieldData>
): AboutClaimFieldData => {
  return {
    ...aboutClaimFieldData,
    ...customData,
  };
};

/**
 * Get scenario data by name
 * @param scenario - Scenario name
 * @returns AboutClaimFieldData for the specified scenario
 */
export const getScenarioData = (
  scenario: 'default' | 'cow-disease' | 'goat-accident' | 'multiple-animals'
): AboutClaimFieldData => {
  const scenarios = {
    'default': aboutClaimFieldData,
    'cow-disease': cowDiseaseClaimData,
    'goat-accident': goatAccidentClaimData,
    'multiple-animals': multipleAnimalsClaimData,
  };

  return scenarios[scenario];
};

/**
 * Validate required fields
 * @param data - Field data to validate
 * @returns Array of missing required fields
 */
export const validateRequiredFields = (
  data: Partial<AboutClaimFieldData>
): string[] => {
  const requiredFields: (keyof AboutClaimFieldData)[] = [
    'report-title',
    'policy-no',
    'claim-no',
    'period',
    'sum-insured',
    'relevant-si',
    'deputing-office',
    'policy-holder',
    'subject-matter',
    'actual-time-loss',
    'nature-loss',
  ];

  const missingFields: string[] = [];

  for (const field of requiredFields) {
    if (!data[field] || data[field].trim() === '') {
      missingFields.push(field);
    }
  }

  return missingFields;
};

/**
 * Format currency value
 * @param amount - Amount to format
 * @returns Formatted currency string
 */
export const formatCurrency = (amount: number): string => {
  return `₹ ${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * Format date to DD-MM-YYYY
 * @param date - Date object or string
 * @returns Formatted date string
 */
export const formatDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = dateObj.getFullYear();
  return `${day}-${month}-${year}`;
};

/**
 * Generate policy period string
 * @param startDate - Policy start date
 * @param endDate - Policy end date
 * @returns Formatted period string
 */
export const generatePolicyPeriod = (startDate: Date | string, endDate: Date | string): string => {
  const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate;

  const formatDateForPeriod = (date: Date): string => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  return `${formatDateForPeriod(start)} to ${formatDateForPeriod(end)}`;
};

// ==================== EXPORT ALL SCENARIOS ====================

/**
 * Collection of all available scenarios
 */
export const allScenarios = {
  default: aboutClaimFieldData,
  cowDisease: cowDiseaseClaimData,
  goatAccident: goatAccidentClaimData,
  multipleAnimals: multipleAnimalsClaimData,
};

/**
 * Default export with commonly used data and utilities
 */
export default {
  data: aboutClaimFieldData,
  scenarios: allScenarios,
  helpers: {
    createAboutClaimData,
    getScenarioData,
    validateRequiredFields,
    formatCurrency,
    formatDate,
    generatePolicyPeriod,
  },
};

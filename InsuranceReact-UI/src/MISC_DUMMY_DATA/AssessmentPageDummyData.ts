/**
 * Dummy Data for AssessmentPage Component
 * 
 * This file contains sample data for the Assessment page in the Survey Report.
 * The Assessment page is a cattle loss adjustment form containing:
 * - Health certificate details
 * - Treatment history
 * - Postmortem and valuation details
 * - Animal/carcass details
 * - Assessment calculations
 * - Comments
 * 
 * Usage:
 * ```tsx
 * import { assessmentFieldData, createAssessmentData } from './MISC_DUMMY_DATA/AssessmentPageDummyData';
 * import AssessmentPage from './components/survey/pages/AssessmentPage';
 * 
 * function App() {
 *   return (
 *     <AssessmentPage 
 *       fieldData={assessmentFieldData}
 *       // ... other props
 *     />
 *   );
 * }
 * ```
 */

// ==================== TYPE DEFINITIONS ====================

/**
 * Field Data Interface
 * Contains all editable and display fields for the Assessment page
 */
export interface AssessmentFieldData {
  // Section I: Health Certificate Details
  'health-cert-date': string;
  'health-cert-number': string;
  'health-cert-value': string;

  // Section II: Treatment History
  'doctor-name': string;
  'disease-start-date': string;
  'treatment-details': string;

  // Section III: Postmortem & Valuation Details
  'postmortem-by': string;
  'death-datetime': string;
  'postmortem-datetime': string;

  // Animal Detail/Carcass Details Table
  'tag-no': string;
  'tag-intact': string;
  'breed': string;
  'age': string;
  'colour': string;
  'horns': string;
  'calving': string;
  'marks': string;
  'pregnancy': string;
  'condition': string;
  'others': string;

  // Cause of Death & Valuation
  'cause-death-text': string;
  'valuation-death': string;
  'market-value': string;

  // Section 5: Assessment Table
  'value-commencement': string;
  'notes-commencement': string;
  'market-value-death': string;
  'notes-market-value': string;
  'gross-loss': string;
  'notes-gross-loss': string;
  'deduction-ptd': string;
  'notes-ptd': string;
  'less-excess': string;
  'notes-excess': string;
  'net-loss': string;
  'notes-net-loss': string;

  // Comment Section
  'assessment-comment': string;
}

// ==================== DEFAULT SAMPLE DATA ====================

/**
 * Default Assessment Page Data - Buffalo Insurance Scenario
 */
export const assessmentFieldData: AssessmentFieldData = {
  // Section I: Health Certificate Details
  'health-cert-date': '',
  'health-cert-number': '',
  'health-cert-value': '',

  // Section II: Treatment History
  'doctor-name': '',
  'disease-start-date': '',
  'treatment-details': '',

  // Section III: Postmortem & Valuation Details
  'postmortem-by': '',
  'death-datetime': ' ',
  'postmortem-datetime': '',

  // Animal Detail/Carcass Details Table
  'tag-no': '',
  'tag-intact': '',
  'breed': '',
  'age': '',
  'colour': '',
  'horns': '',
  'calving': '',
  'marks': '',
  'pregnancy': '',
  'condition': '',
  'others': '',

  // Cause of Death & Valuation
  'cause-death-text': '',
  'valuation-death': '',
  'market-value': '',

  // Section 5: Assessment Table
  'value-commencement': '',
  'notes-commencement': '',
  'market-value-death': '',
  'notes-market-value': '',
  'gross-loss': '',
  'notes-gross-loss': '',
  'deduction-ptd': '',
  'notes-ptd': '',
  'less-excess': '',
  'notes-excess': '',
  'net-loss': '',
  'notes-net-loss': '',

  // Comment Section
  'assessment-comment': 'Claim verified and found admissible. All documents in order. Recommended for settlement.'
};

// ==================== HELPER FUNCTIONS ====================

/**
 * Creates custom assessment data by merging with defaults
 * @param customData - Partial assessment data to override defaults
 * @returns Complete AssessmentFieldData object
 */
export function createAssessmentData(
  customData: Partial<AssessmentFieldData> = {}
): AssessmentFieldData {
  return {
    ...assessmentFieldData,
    ...customData
  };
}

/**
 * Creates empty assessment data structure
 * Useful for initializing new forms
 */
export function createEmptyAssessmentData(): AssessmentFieldData {
  return {
    // Section I: Health Certificate Details
    'health-cert-date': '',
    'health-cert-number': '',
    'health-cert-value': '',

    // Section II: Treatment History
    'doctor-name': '',
    'disease-start-date': '',
    'treatment-details': '',

    // Section III: Postmortem & Valuation Details
    'postmortem-by': '',
    'death-datetime': '',
    'postmortem-datetime': '',

    // Animal Detail/Carcass Details Table
    'tag-no': '',
    'tag-intact': '',
    'breed': '',
    'age': '',
    'colour': '',
    'horns': '',
    'calving': '',
    'marks': '',
    'pregnancy': '',
    'condition': '',
    'others': '',

    // Cause of Death & Valuation
    'cause-death-text': '',
    'valuation-death': '',
    'market-value': '',

    // Section 5: Assessment Table
    'value-commencement': '',
    'notes-commencement': '',
    'market-value-death': '',
    'notes-market-value': '',
    'gross-loss': '',
    'notes-gross-loss': '',
    'deduction-ptd': '',
    'notes-ptd': '',
    'less-excess': '',
    'notes-excess': '',
    'net-loss': '',
    'notes-net-loss': '',

    // Comment Section
    'assessment-comment': ''
  };
}

/**
 * Validates assessment data for required fields
 * @param data - Assessment data to validate
 * @returns Object containing validation status and errors
 */
export function validateAssessmentData(data: AssessmentFieldData): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Required fields validation
  if (!data['health-cert-date']) errors.push('Health Certificate Date is required');
  if (!data['tag-no']) errors.push('Tag Number is required');
  if (!data['breed']) errors.push('Breed is required');
  if (!data['cause-death-text']) errors.push('Cause of Death is required');
  if (!data['net-loss']) errors.push('Net Loss amount is required');

  return {
    isValid: errors.length === 0,
    errors
  };
}

// ==================== SAMPLE DATASETS ====================

/**
 * Alternative Sample Data - Cattle Insurance Scenario
 */
export const assessmentFieldDataCattle: AssessmentFieldData = {
  'health-cert-date': '2024-04-15',
  'health-cert-number': 'HC/2024/GJ/005678',
  'health-cert-value': '₹ 65,000',

  'doctor-name': 'Dr. Amit Patel (Private Veterinarian)',
  'disease-start-date': '2024-04-22',
  'treatment-details': 'Cow showed symptoms of bloat. Gas relief therapy administered. Trocar and cannula used for immediate relief. Oral medication provided.',

  'postmortem-by': 'Dr. Priya Shah, Govt. Veterinary Dispensary, Anand',
  'death-datetime': '2024-04-24T08:15',
  'postmortem-datetime': '2024-04-24T16:30',

  'tag-no': 'GJ-AND-2024-3421',
  'tag-intact': 'Yes',
  'breed': 'Gir Cow',
  'age': '4 Years 7 Months',
  'colour': 'Light Brown with white patches',
  'horns': 'Present, Medium sized',
  'calving': '2nd Calving',
  'marks': 'None significant',
  'pregnancy': 'Yes, 3 months pregnant',
  'condition': 'Fair to Good',
  'others': 'Milk yield: 8-10 liters/day',

  'cause-death-text': 'Post-mortem examination revealed severe tympany (bloat) with rumen distension. Pressure on diaphragm and lungs caused respiratory failure. Despite timely intervention, the animal could not be saved due to severity of condition.',
  'valuation-death': '₹ 60,000',
  'market-value': '₹ 58,000',

  'value-commencement': '₹ 65,000',
  'notes-commencement': 'As per Health Certificate',
  'market-value-death': '₹ 58,000',
  'notes-market-value': 'Assessed market value',
  'gross-loss': '₹ 58,000',
  'notes-gross-loss': 'Market value considered',
  'deduction-ptd': '₹ 0',
  'notes-ptd': 'No pre-existing condition',
  'less-excess': '₹ 5,000',
  'notes-excess': 'Policy excess applicable',
  'net-loss': '₹ 53,000',
  'notes-net-loss': 'Final assessed amount',

  'assessment-comment': 'Claim verified and found admissible. All documents in order. Recommended for settlement.'
};

/**
 * Sample Data - High Value Buffalo
 */
export const assessmentFieldDataHighValue: AssessmentFieldData = {
  ...assessmentFieldData,
  'health-cert-value': '₹ 1,50,000',
  'breed': 'Jaffarabadi Buffalo',
  'value-commencement': '₹ 1,50,000',
  'market-value-death': '₹ 1,40,000',
  'gross-loss': '₹ 1,40,000',
  'less-excess': '₹ 7,000',
  'net-loss': '₹ 1,33,000',
  'others': 'Championship winner, High milk yielder (18-20 liters/day)'
};

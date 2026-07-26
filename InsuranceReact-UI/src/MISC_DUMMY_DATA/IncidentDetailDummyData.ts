/**
 * Dummy Data for IncidentDetail Component
 * 
 * This file contains sample data for testing and development of the IncidentDetail component.
 * Import and use this data instead of prop drilling from parent components.
 * 
 * Usage:
 * ```tsx
 * import { sampleIntimationData, sampleFormData } from './MISC_DUMMY_DATA/IncidentDetailDummyData';
 * import { IncidentDetail } from './components/IncidentDetail';
 * 
 * function App() {
 *   return (
 *     <IncidentDetail 
 *       intimationData={sampleIntimationData}
 *       initialFormData={sampleFormData}
 *     />
 *   );
 * }
 * ```
 */

import type { IntimationData, FormData } from '../components/IncidentDetail';

// ==================== INTIMATION DATA (Read-only Fields) ====================

/**
 * Sample Intimation Data - Auto-populated from API/Database
 * These fields are read-only and displayed in the first section
 */
export const sampleIntimationData: IntimationData = {
  department: 'Non-Motor',
  nonMotorType: 'Miscellaneous',
  surveyType: 'Final Survey',
  dateOfIntimation: '15/10/2025',
  dateOfLoss: '12/10/2025',
  placeOfLoss: 'Village Rampur, Tehsil Bareilly, District Bareilly, Uttar Pradesh',
  assetDetail: 'OIC1008A - Cattle Insurance Policy',
  insurerName: 'United India Insurance Company Limited',
  insuredName: 'Mukesh Kumar Sharma',
  mobileNo: '+91 9876543210',
  estimatedLossAmount: '₹ 85,000',
  provisionalAmount: '₹ 75,000',
  reinstatementWith: 'Local Veterinary Hospital',
  reinstatementMobile: '+91 9123456789',
  reinstatementEmail: 'vet.bareilly@example.com',
};

/**
 * Alternate Intimation Data - Different scenario
 */
export const alternateIntimationData: IntimationData = {
  department: 'Non-Motor',
  nonMotorType: 'Livestock',
  surveyType: 'Spot Survey',
  dateOfIntimation: '20/12/2025',
  dateOfLoss: '18/12/2025',
  placeOfLoss: 'Gram Panchayat Madhavpur, Block Sadar, Lucknow, Uttar Pradesh',
  assetDetail: 'CATTLE-2024-007812',
  insurerName: 'National Insurance Company Limited',
  insuredName: 'Ramesh Singh Yadav',
  mobileNo: '+91 8765432109',
  estimatedLossAmount: '₹ 1,20,000',
  provisionalAmount: '₹ 1,00,000',
  reinstatementWith: 'Government Veterinary Dispensary',
  reinstatementMobile: '+91 7654321098',
  reinstatementEmail: 'gvd.lucknow@nic.in',
};

/**
 * Minimal Intimation Data - For testing empty states
 */
export const minimalIntimationData: IntimationData = {
  department: 'Non-Motor',
  nonMotorType: 'Cattle Insurance',
  surveyType: 'Preliminary Survey',
  dateOfIntimation: '—',
  dateOfLoss: '—',
  placeOfLoss: '—',
  assetDetail: '—',
  insurerName: '—',
  insuredName: '—',
  mobileNo: '—',
  estimatedLossAmount: '—',
  provisionalAmount: '—',
  reinstatementWith: '—',
  reinstatementMobile: '—',
  reinstatementEmail: '—',
};

// ==================== FORM DATA (Editable Fields) ====================

/**
 * Sample Form Data - Pre-filled for testing
 * These fields are editable by the user
 */
export const sampleFormData: Partial<FormData> = {
  // Additional Details (16-30)
  financeBank: 'M/s State Bank of India, Bareilly Branch',
  policyType: 'Cattle Insurance - Scheme Based',
  subjectMatter: 'Cattle - Buffalo (Murrah Breed)',
  endorsement: 'As per policy terms and conditions',
  totalSumInsured: '₹ 85,000',
  relevantSumInsured: '₹ 85,000',
  lossRevealedDate: '12/10/2025 at 06:30 AM',
  personAtLoss: 'Insured and Family Members',
  witnessAtLoss: 'Neighbour - Suresh Sharma, Ward Member - Rajesh Kumar',
  surveyLocation: 'Insured Premises - Village Rampur',
  representativeAtSurvey: 'Owner/Insured - Mukesh Kumar Sharma',
  firStatus: 'Not Required',
  otherAuthority: 'None',
  purposeOfLivestock: 'Milk Production for Household and Commercial Use',
  numberOfLivestock: 'One (01) Buffalo as per policy',

  // Livestock/Cattle Detail (31-56)
  healthCertificateDate: '15/08/2025',
  healthCertificateNo: 'HC/2025/BLY/08154',
  valueInHealthCertificate: '₹ 85,000 (As per veterinary assessment)',
  treatmentByDoctor: 'Yes - Government Veterinary Doctor, Dr. Amit Kumar',
  doctorName: 'Dr. Amit Kumar',
  diseaseStartOn: '2 Days before death (10/10/2025)',
  treatmentDetails: 'Medical prescription and treatment records attached as Annexure-A',
  postMortemHeldBy: 'Government Veterinary Officer - Dr. R.K. Verma',
  postMortemDoctorName: 'Dr. R.K. Verma',
  dateTimeDeath: '12/10/2025 at 05:00 AM',
  postMortemHeld: '12/10/2025 at 02:00 PM',
  identificationTagNo: 'TAG-UP-BLY-2025-4587',
  identificationTagIntact: 'Yes - Tag intact and verified',
  breed: 'Murrah (Pure Breed)',
  age: '6 Years',
  colour: 'Black',
  horns: 'Curved, Medium Size',
  marks: 'White patch on forehead, Small scar on left hind leg',
  condition: 'Good - Well maintained before illness',
  milkAtStart: '12 Litres per day',
  milk2MonthBefore: '10 Litres per day',
  milkAtDeath: '0 Litres',
  valuationByDoctor: '₹ 85,000',
  marketValueAtLoss: '₹ 90,000',
  disposalMethod: 'Buried at designated location as per government guidelines',
  causeOfLossByDoctor: 'Acute Enteritis (As per post-mortem report)',
};

/**
 * Partial Form Data - For testing incomplete forms
 */
export const partialFormData: Partial<FormData> = {
  financeBank: 'M/s Punjab National Bank',
  policyType: 'Cattle Insurance - Non-Scheme',
  subjectMatter: 'Cattle - Cow (HF Crossbreed)',
  totalSumInsured: '₹ 65,000',
  relevantSumInsured: '₹ 65,000',
  lossRevealedDate: '20/12/2025 at 07:00 AM',
  breed: 'HF Crossbreed',
  age: '4 Years',
  colour: 'Black and White',
  milkAtStart: '15 Litres per day',
  // Other fields left empty for testing
};

/**
 * Empty Form Data - For fresh form testing
 */
export const emptyFormData: Partial<FormData> = {
  // All fields empty
};

// ==================== MULTIPLE SCENARIOS ====================

/**
 * Collection of different incident scenarios for comprehensive testing
 */
export const incidentScenarios = {
  buffalo_disease: {
    intimation: sampleIntimationData,
    form: sampleFormData,
  },
  cow_accident: {
    intimation: {
      ...sampleIntimationData,
      surveyType: 'Spot Survey',
      dateOfLoss: '05/12/2025',
      placeOfLoss: 'Near Highway Bypass, Agra',
      insuredName: 'Pradeep Kumar Gupta',
      estimatedLossAmount: '₹ 70,000',
    } as IntimationData,
    form: {
      ...partialFormData,
      subjectMatter: 'Cattle - Cow (Jersey)',
      causeOfLossByDoctor: 'Road Traffic Accident',
      dateTimeDeath: '05/12/2025 at 03:30 PM',
      firStatus: 'Yes - FIR No. 125/2025 dated 05/12/2025',
    } as Partial<FormData>,
  },
  goat_natural_death: {
    intimation: {
      ...sampleIntimationData,
      nonMotorType: 'Goat Insurance',
      surveyType: 'Final Survey',
      assetDetail: 'GOAT-2025-003421',
      estimatedLossAmount: '₹ 25,000',
    } as IntimationData,
    form: {
      financeBank: 'No Finance',
      policyType: 'Goat Insurance - Government Scheme',
      subjectMatter: 'Goat - Barbari Breed',
      totalSumInsured: '₹ 25,000',
      relevantSumInsured: '₹ 25,000',
      breed: 'Barbari',
      age: '3 Years',
      colour: 'White with brown patches',
      horns: 'Small, curved',
      causeOfLossByDoctor: 'Natural Death - Old Age',
    } as Partial<FormData>,
  },
};

// ==================== HELPER FUNCTIONS ====================

/**
 * Get random intimation data for testing
 */
export const getRandomIntimationData = (): IntimationData => {
  const scenarios = [sampleIntimationData, alternateIntimationData];
  return scenarios[Math.floor(Math.random() * scenarios.length)];
};

/**
 * Get random form data for testing
 */
export const getRandomFormData = (): Partial<FormData> => {
  const formDataOptions = [sampleFormData, partialFormData];
  return formDataOptions[Math.floor(Math.random() * formDataOptions.length)];
};

/**
 * Merge custom data with sample data
 */
export const mergeWithSampleData = (customData: Partial<FormData>): Partial<FormData> => {
  return {
    ...sampleFormData,
    ...customData,
  };
};

/**
 * Create test data with specific completion percentage
 * @param completionPercent - Target completion percentage (0-100)
 */
export const createTestDataWithCompletion = (completionPercent: number): Partial<FormData> => {
  const allFields = Object.keys(sampleFormData) as (keyof FormData)[];
  const targetFields = Math.floor((allFields.length * completionPercent) / 100);
  
  const result: Partial<FormData> = {};
  for (let i = 0; i < targetFields; i++) {
    const key = allFields[i];
    result[key] = sampleFormData[key];
  }
  
  return result;
};

// ==================== EXPORT DEFAULT ====================

/**
 * Default export with commonly used data
 */
export default {
  intimation: sampleIntimationData,
  form: sampleFormData,
  scenarios: incidentScenarios,
  helpers: {
    getRandomIntimationData,
    getRandomFormData,
    mergeWithSampleData,
    createTestDataWithCompletion,
  },
};
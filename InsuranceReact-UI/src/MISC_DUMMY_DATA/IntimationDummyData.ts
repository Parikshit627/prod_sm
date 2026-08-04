/**
 * Dummy Data for Intimation Component
 * 
 * This file contains all mock/dummy data for the Non-Motor Intimation form.
 * It includes dropdown options, sample form data, and validation test cases.
 * 
 * Usage:
 * ```tsx
 * import { 
 *   insurers, 
 *   branches, 
 *   surveyors, 
 *   sampleIntimationData 
 * } from './MISC_DUMMY_DATA/IntimationDummyData';
 * 
 * // Use in your component
 * const [formData, setFormData] = useState(sampleIntimationData);
 * ```
 */

// ==================== TYPE DEFINITIONS ====================

/**
 * Comment Interface
 * Represents a single comment/note entry
 */
export interface IntimationComment {
  text: string;
  timestamp: string;
  timeAdded: string; // ISO 8601 format for API
  createdBy?: string;
}

/**
 * Existing Case Interface
 * Used for duplicate case validation
 */
export interface ExistingCase {
  policyNo: string;
  claimNo: string;
  assetDetail: string;
  dateLoss: string;
}

/**
 * Complete Intimation Form Data Interface
 */
export interface IntimationFormData {
  // Basic Information
  nonMotorType: string;
  surveyType: string;
  dateIntimation: string; // ISO date string
  dateLoss: string; // ISO date string
  placeLoss: string;
  lossTime: string;     
  lossDuration: string;
  dateSurvey: string;   
  // Asset & Policy Details
  assetDetail: string;
  policyStart: string; // ISO date string
  policyTime: string; // Time string
  policyEnd: string; // ISO date string
  policyNo: string;
  claimNo: string;
  tempRefNo: string;
  
  // Insurer Details
  insurer: string;
  insurerName: string;
  deputingOffice: string;
  deputingOfficeName: string;
  deputingAddress: string;
  underwritingOffice: string;
  underwritingOfficeName: string;
  underwritingAddress: string;
  
  // Insured Details
  insuredName: string;
  insuredMobile: string;
  insuredEmail: string;
  insuredAddress: string;
  insuredPAN: string;
  insuredAadhaar: string;
  insuredGSTN: string;
  insuredAccountNo: string;
  insuredBankName: string;
  insuredIFSC: string;
  
  // Workshop/Reinstatement Details
  workshopName: string;
  workshopMobile: string;
  workshopEmail: string;
  workshopAddress: string;
  workshopPinCode: string;
  workshopGSTN: string;
  workshopType: string;
  workshopAccountNo: string;
  workshopBankName: string;
  workshopIFSC: string;
  
  // Estimate Details
  estimateDate: string; // ISO date string
  estimatedAmount: number;
  provisionalAmount: number;
  
  // Assignment Details
  branch: string;
  surveyor: string;
  surveyorMobile: string;
  surveyorEmail: string;
  backOfficer: string;
  backOfficerMobile: string;
  backOfficerEmail: string;
}

// ==================== DROPDOWN OPTIONS DATA ====================

/**
 * List of Insurance Companies
 * Used in the "Select Insurer" dropdown
 */
export const insurers: string[] = [
  'NIA',
  'NIC',
  'OIC',
  'UIIC',
  'ICICI',
  'ROYAL',
  'MAGMA',
  'HDFC ERGO',
  'BAJAJ ALLIANZ',
  'TATA AIG',
  'RELIANCE',
  'IFFCO TOKIO',
  'FUTURE GENERALI',
  'SBI GENERAL',
  'LIBERTY',
];

/**
 * List of Deputing Offices
 * Used in the "Deputing Office" dropdown
 */
export const deputingOffices: string[] = [
  'DO-001 - New Delhi',
  'DO-002 - Mumbai',
  'DO-003 - Bangalore',
  'DO-004 - Chennai',
  'DO-005 - Kolkata',
  'DO-006 - Pune',
  'DO-007 - Hyderabad',
  'DO-008 - Ahmedabad',
];

/**
 * List of Underwriting Offices
 * Used in the "Underwriting Office" dropdown
 */
export const underwritingOffices: string[] = [
  'UO-101 - Head Office Delhi',
  'UO-102 - Regional Mumbai',
  'UO-103 - Regional Pune',
  'UO-104 - Regional Jaipur',
  'UO-105 - Regional Bangalore',
  'UO-106 - Regional Chennai',
];

/**
 * List of Branch Offices
 * Used in the "Branch" dropdown (right sidebar)
 */
export const branches: string[] = [
  'HO-Rohini',
  'BO-Jaipur',
  'BO-Lucknow',
  'BO-Mumbai',
  'BO-Bangalore',
  'BO-Chennai',
  'PolicyBazaar-BO-ATS',
  'HO-Delhi',
  'BO-Pune',
  'BO-Hyderabad',
];

/**
 * List of Surveyors
 * Used in the "Surveyor Name" dropdown
 */
export const surveyors: string[] = [
  'Rajiv Chauhan',
  'Arun Shokhand',
  'Sanjay Kumar',
  'Priya Sharma',
  'Amit Verma',
  'Arun Dev Singh',
  'Rajneesh Kumar',
  'Anil Kumar',
  'Rohit Desai',
  'Kavita Singh',
];

/**
 * List of Back Office Officers
 * Used in the "Back Officer" dropdown
 */
export const backOfficers: string[] = [
  'N. Nagwan',
  'Ashu Nehniwal',
  'Rachit Kumar',
  'Kavita Singh',
  'Rohit Desai',
  'HIMANSHU JOSHI',
  'Reema',
  'NISHU',
  'Amit',
  'Priya',
];

/**
 * Non-Motor Type Options
 * Used in the "Non-Motor Type" dropdown
 */
export const nonMotorTypes = [
  { value: 'cattle', label: '🐄 Cattle', emoji: '🐄' },
  { value: 'shopkeeper', label: '🏪 Shopkeeper', emoji: '🏪' },
  { value: 'burglary', label: '🔐 Burglary', emoji: '🔐' },
  { value: 'property', label: '🏠 Property', emoji: '🏠' },
  { value: 'liability', label: '⚖️ Liability', emoji: '⚖️' },
  { value: 'marine', label: '🚢 Marine', emoji: '🚢' },
];

/**
 * Survey Type Options
 */
export const surveyTypes = [
  { value: 'final', label: 'Final Survey' },
  { value: 'spot', label: 'Spot Survey' },
  { value: 'reinspection', label: 'Re-Inspection' },
  { value: 'other', label: 'Other' },
];

/**
 * Workshop Type Options
 */
export const workshopTypes = [
  { value: 'dealer', label: 'Dealer' },
  { value: 'authorized', label: 'Authorized' },
  { value: 'local', label: 'Local' },
  { value: 'other', label: 'Other' },
];

// ==================== VALIDATION DATA ====================

/**
 * Mock existing cases database
 * Used for duplicate case validation
 * 
 * TODO: Replace with actual API call to database
 */
export const existingCases: ExistingCase[] = [
  {
    policyNo: 'POL2024123456',
    claimNo: 'CLM2024567890',
    assetDetail: 'DL-12CA-1234',
    dateLoss: '2024-09-28',
  },
  {
    policyNo: 'POL2024987654',
    claimNo: 'CLM2024345678',
    assetDetail: 'UP-17AT-9291',
    dateLoss: '2024-09-25',
  },
  {
    policyNo: 'POL2024556677',
    claimNo: 'CLM2024889900',
    assetDetail: 'MH-02BX-5678',
    dateLoss: '2024-10-05',
  },
];

// ==================== SAMPLE FORM DATA ====================

/**
 * Empty/Default Form Data
 * Use this for initializing a fresh form
 */
export const defaultIntimationData: IntimationFormData = {
  nonMotorType: '',
  surveyType: 'final',
  dateIntimation: '',
  dateLoss: '',
  lossTime: '',     
  lossDuration:'',
  dateSurvey: '',        
  placeLoss: '',
  assetDetail: '',
  policyStart: '',
  policyTime: '',
  policyEnd: '',
  policyNo: '',
  claimNo: '',
  tempRefNo: '',
  insurer: '',
  insurerName: '',
  deputingOffice: '',
  deputingOfficeName: '',
  deputingAddress: '',
  underwritingOffice: '',
  underwritingOfficeName: '',
  underwritingAddress: '',
  insuredName: '',
  insuredMobile: '',
  insuredEmail: '',
  insuredAddress: '',
  insuredPAN: '',
  insuredAadhaar: '',
  insuredGSTN: '',
  insuredAccountNo: '',
  insuredBankName: '',
  insuredIFSC: '',
  workshopName: '',
  workshopMobile: '',
  workshopEmail: '',
  workshopAddress: '',
  workshopPinCode: '',
  workshopGSTN: '',
  workshopType: 'authorized',
  workshopAccountNo: '',
  workshopBankName: '',
  workshopIFSC: '',
  estimateDate: '',
  estimatedAmount: 0,
  provisionalAmount: 0,
  branch: 'select',
  surveyor: 'select',
  surveyorMobile: '',
  surveyorEmail: '',
  backOfficer: 'select',
  backOfficerMobile: '',
  backOfficerEmail: '',
};

/**
 * Sample Populated Form Data - Shopkeeper Insurance
 * Use this for testing/demo purposes
 */
export const sampleShopkeeperData: IntimationFormData = {
  nonMotorType: 'shopkeeper',
  surveyType: 'final',
  dateIntimation: '2024-10-15',
  dateLoss: '2024-10-12',
  placeLoss: 'Shop No. 15, Central Market, Delhi',
  assetDetail: 'OIC1008A',
  policyStart: '2024-07-01',
  policyTime: '00:00',
  policyEnd: '2025-06-30',
  policyNo: 'POL2024112233',
  claimNo: 'CLM2024334455',
  tempRefNo: 'TMP2024556677',
  insurer: 'uiic',
  insurerName: 'United India Insurance Company Limited',
  deputingOffice: 'do-001',
  deputingOfficeName: 'New Delhi Regional Office',
  deputingAddress: 'Jeevan Bharati Tower, Connaught Place, New Delhi - 110001',
  underwritingOffice: 'uo-101',
  underwritingOfficeName: 'Head Office Delhi',
  underwritingAddress: '24, Asaf Ali Road, New Delhi - 110002',
  insuredName: 'Mukesh Sharma',
  insuredMobile: '9876543210',
  insuredEmail: 'mukesh.sharma@gmail.com',
  insuredAddress: '123, Main Road, Connaught Place, New Delhi - 110001',
  insuredPAN: 'ABCDE1234F',
  insuredAadhaar: '1234 5678 9012',
  insuredGSTN: '07ABCDE1234F1Z5',
  insuredAccountNo: '1234567890123456',
  insuredBankName: 'State Bank of India',
  insuredIFSC: 'SBIN0001234',
  workshopName: 'Local Contractor Services',
  workshopMobile: '9123456789',
  workshopEmail: 'contractor@example.com',
  workshopAddress: 'Plot No. 45, Industrial Area, Delhi',
  workshopPinCode: '110020',
  workshopGSTN: '07FGHIJ5678K1L9',
  workshopType: 'local',
  workshopAccountNo: '6543210987654321',
  workshopBankName: 'HDFC Bank',
  workshopIFSC: 'HDFC0001234',
  estimateDate: '2024-10-18',
  estimatedAmount: 45000.00,
  provisionalAmount: 30000.00,
  branch: 'ho-rohini',
  surveyor: 'rajiv-chauhan',
  surveyorMobile: '9988776655',
  surveyorEmail: 'rajiv.chauhan@surveymaster.com',
  backOfficer: 'n.-nagwan',
  backOfficerMobile: '9876012345',
  backOfficerEmail: 'n.nagwan@surveymaster.com',
};

/**
 * Sample Populated Form Data - Cattle Insurance
 * Use this for testing/demo purposes
 */
export const sampleCattleData: IntimationFormData = {
  nonMotorType: 'cattle',
  surveyType: 'final',
  dateIntimation: '2024-12-20',
  dateLoss: '2024-12-18',
  lossTime: '14:30',     
  lossDuration: '',
  dateSurvey: '2024-12-20', // ← ADD
  placeLoss: 'Village Rampur, Baghpat District, Uttar Pradesh',
  assetDetail: 'CATTLE-TAG-7892',
  policyStart: '2024-06-01',
  policyTime: '00:00',
  policyEnd: '2025-05-31',
  policyNo: 'POL2024556789',
  claimNo: 'CLM2024778899',
  tempRefNo: 'TMP2024998877',
  insurer: 'uiic',
  insurerName: 'United India Insurance Company Limited',
  deputingOffice: 'do-001',
  deputingOfficeName: 'New Delhi Regional Office',
  deputingAddress: 'Jeevan Bharati Tower, Connaught Place, New Delhi - 110001',
  underwritingOffice: 'uo-101',
  underwritingOfficeName: 'Head Office Delhi',
  underwritingAddress: '24, Asaf Ali Road, New Delhi - 110002',
  insuredName: 'Ramesh Kumar Sharma',
  insuredMobile: '9876543210',
  insuredEmail: 'ramesh.farmer@gmail.com',
  insuredAddress: 'Village Rampur, Post Baraut, Baghpat - 250611',
  insuredPAN: 'ABCPK1234L',
  insuredAadhaar: '1234 5678 9012',
  insuredGSTN: '',
  insuredAccountNo: '1234567890123456',
  insuredBankName: 'State Bank of India',
  insuredIFSC: 'SBIN0001234',
  workshopName: '',
  workshopMobile: '',
  workshopEmail: '',
  workshopAddress: '',
  workshopPinCode: '',
  workshopGSTN: '',
  workshopType: 'authorized',
  workshopAccountNo: '',
  workshopBankName: '',
  workshopIFSC: '',
  estimateDate: '2024-12-21',
  estimatedAmount: 75000.00,
  provisionalAmount: 50000.00,
  branch: 'ho-rohini',
  surveyor: 'rajiv-chauhan',
  surveyorMobile: '9988776655',
  surveyorEmail: 'rajiv.chauhan@surveymaster.com',
  backOfficer: 'n.-nagwan',
  backOfficerMobile: '9876012345',
  backOfficerEmail: 'n.nagwan@surveymaster.com',
};

/**
 * Sample Populated Form Data - Burglary Insurance
 * Use this for testing/demo purposes
 */
export const sampleBurglaryData: IntimationFormData = {
  nonMotorType: 'burglary',
  surveyType: 'spot',
  dateIntimation: '2024-11-20',
  dateLoss: '2024-11-18',
  placeLoss: 'Residence at H-123, Sector 21, Rohini, Delhi',
  assetDetail: 'RES-2024-001',
  policyStart: '2024-01-01',
  policyTime: '00:00',
  policyEnd: '2024-12-31',
  policyNo: 'POL2024778899',
  claimNo: 'CLM2024990011',
  tempRefNo: 'TMP2024112233',
  insurer: 'hdfc-ergo',
  insurerName: 'HDFC ERGO General Insurance Company Ltd',
  deputingOffice: 'do-002',
  deputingOfficeName: 'Mumbai Regional Office',
  deputingAddress: '1st Floor, HDFC House, Mumbai - 400001',
  underwritingOffice: 'uo-102',
  underwritingOfficeName: 'Regional Mumbai',
  underwritingAddress: 'Nariman Point, Mumbai - 400021',
  insuredName: 'Priya Malhotra',
  insuredMobile: '9998887776',
  insuredEmail: 'priya.malhotra@email.com',
  insuredAddress: 'H-123, Sector 21, Rohini, Delhi - 110085',
  insuredPAN: 'BCDEF5678G',
  insuredAadhaar: '9876 5432 1098',
  insuredGSTN: '',
  insuredAccountNo: '8765432109876543',
  insuredBankName: 'ICICI Bank',
  insuredIFSC: 'ICIC0001234',
  workshopName: '',
  workshopMobile: '',
  workshopEmail: '',
  workshopAddress: '',
  workshopPinCode: '',
  workshopGSTN: '',
  workshopType: 'authorized',
  workshopAccountNo: '',
  workshopBankName: '',
  workshopIFSC: '',
  estimateDate: '2024-11-22',
  estimatedAmount: 125000.00,
  provisionalAmount: 80000.00,
  branch: 'ho-delhi',
  surveyor: 'sanjay-kumar',
  surveyorMobile: '9887766554',
  surveyorEmail: 'sanjay.kumar@surveymaster.com',
  backOfficer: 'rachit-kumar',
  backOfficerMobile: '9765432109',
  backOfficerEmail: 'rachit.kumar@surveymaster.com',
};

/**
 * Sample Populated Form Data - Property Insurance
 * Use this for testing/demo purposes
 */
export const samplePropertyData: IntimationFormData = {
  nonMotorType: 'property',
  surveyType: 'final',
  dateIntimation: '2024-12-01',
  dateLoss: '2024-11-28',
  placeLoss: 'Commercial Complex, MG Road, Bangalore',
  assetDetail: 'PROP-BLR-456',
  policyStart: '2024-04-01',
  policyTime: '00:00',
  policyEnd: '2025-03-31',
  policyNo: 'POL2024445566',
  claimNo: 'CLM2024667788',
  tempRefNo: 'TMP2024889900',
  insurer: 'bajaj-allianz',
  insurerName: 'Bajaj Allianz General Insurance Company Limited',
  deputingOffice: 'do-003',
  deputingOfficeName: 'Bangalore Regional Office',
  deputingAddress: 'MG Road, Bangalore - 560001',
  underwritingOffice: 'uo-105',
  underwritingOfficeName: 'Regional Bangalore',
  underwritingAddress: 'Indiranagar, Bangalore - 560038',
  insuredName: 'Ramesh Properties Pvt Ltd',
  insuredMobile: '9876501234',
  insuredEmail: 'ramesh.properties@business.com',
  insuredAddress: 'Tower A, MG Road, Bangalore - 560001',
  insuredPAN: 'CDEFG9012H',
  insuredAadhaar: '5432 1098 7654',
  insuredGSTN: '29CDEFG9012H1M4',
  insuredAccountNo: '4567890123456789',
  insuredBankName: 'Axis Bank',
  insuredIFSC: 'UTIB0001234',
  workshopName: 'Expert Construction & Repair',
  workshopMobile: '9845012345',
  workshopEmail: 'expert.construction@business.com',
  workshopAddress: 'Whitefield Industrial Area, Bangalore',
  workshopPinCode: '560066',
  workshopGSTN: '29FGHIJ3456K1N8',
  workshopType: 'authorized',
  workshopAccountNo: '9876543210123456',
  workshopBankName: 'HDFC Bank',
  workshopIFSC: 'HDFC0005678',
  estimateDate: '2024-12-05',
  estimatedAmount: 2500000.00,
  provisionalAmount: 1500000.00,
  branch: 'bo-bangalore',
  surveyor: 'amit-verma',
  surveyorMobile: '9876123450',
  surveyorEmail: 'amit.verma@surveymaster.com',
  backOfficer: 'himanshu-joshi',
  backOfficerMobile: '9765098123',
  backOfficerEmail: 'himanshu.joshi@surveymaster.com',
};

// ==================== SAMPLE COMMENTS DATA ====================

/**
 * Sample Comments/Notes
 * Use for testing the comments feature
 */
export const sampleComments: IntimationComment[] = [
  {
    text: 'Initial assessment completed. Property damage appears to be extensive. Recommend immediate site visit.',
    timestamp: 'Dec 15, 2024, 10:30 AM',
    timeAdded: '2024-12-15T10:30:00Z',
    createdBy: 'Rajiv Chauhan',
  },
  {
    text: 'Documents received from insured. PAN and Aadhaar verified successfully.',
    timestamp: 'Dec 15, 2024, 02:15 PM',
    timeAdded: '2024-12-15T14:15:00Z',
    createdBy: 'N. Nagwan',
  },
  {
    text: 'Spoke with insured. They have requested provisional settlement due to urgent repair needs.',
    timestamp: 'Dec 16, 2024, 09:45 AM',
    timeAdded: '2024-12-16T09:45:00Z',
    createdBy: 'Rajiv Chauhan',
  },
];

// ==================== HELPER FUNCTIONS ====================

/**
 * Get a fresh copy of default form data
 * Useful for resetting forms
 */
export function createEmptyIntimationData(): IntimationFormData {
  return { ...defaultIntimationData };
}

/**
 * Get a sample form data by type
 * @param type - The type of sample data ('shopkeeper', 'burglary', 'property')
 * @returns Sample form data
 */
export function getSampleDataByType(type: 'shopkeeper' | 'burglary' | 'property'): IntimationFormData {
  switch (type) {
    case 'shopkeeper':
      return { ...sampleShopkeeperData };
    case 'burglary':
      return { ...sampleBurglaryData };
    case 'property':
      return { ...samplePropertyData };
    default:
      return createEmptyIntimationData();
  }
}

/**
 * Validate if a case already exists in the database
 * @param policyNo - Policy number to check
 * @param claimNo - Claim number to check
 * @param assetDetail - Asset detail to check
 * @param dateLoss - Date of loss to check
 * @returns Object containing validation result and message
 */
export function checkForDuplicateCase(
  policyNo: string,
  claimNo: string,
  assetDetail: string,
  dateLoss: string
): { isDuplicate: boolean; message: string } {
  const duplicateByPolicy = existingCases.find(
    (case_) => case_.policyNo === policyNo && case_.dateLoss === dateLoss
  );
  
  const duplicateByClaim = existingCases.find(
    (case_) => case_.claimNo === claimNo && case_.dateLoss === dateLoss
  );
  
  const duplicateByAsset = existingCases.find(
    (case_) => case_.assetDetail === assetDetail && case_.dateLoss === dateLoss
  );

  if (duplicateByPolicy) {
    return {
      isDuplicate: true,
      message: `A case already exists for Policy No. ${policyNo} with the same date of loss.`,
    };
  }
  
  if (duplicateByClaim) {
    return {
      isDuplicate: true,
      message: `A case already exists for Claim No. ${claimNo} with the same date of loss.`,
    };
  }
  
  if (duplicateByAsset) {
    return {
      isDuplicate: true,
      message: `A case already exists for Asset Detail ${assetDetail} with the same date of loss.`,
    };
  }
  
  return {
    isDuplicate: false,
    message: '',
  };
}
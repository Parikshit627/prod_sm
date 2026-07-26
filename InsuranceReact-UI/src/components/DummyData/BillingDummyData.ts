/**
 * SURVEYMASTER - Billing Page Dummy Data
 * 
 * This file contains sample billing and invoice data for the Billing Page.
 * Used for testing and development purposes.
 */

export interface ItemRow {
  description: string;
  sac: string;
  qty: number;
  price: number;
  taxable: number;
  gst: string;
  amount: number;
}

export interface StateInfo {
  name: string;
  abbr: string;
}

export interface AddressData {
  name: string;
  officeName: string;
  officeCode:string;
  address: string;
  district: string;
  pan: string;
  gstin: string;
  state: string;
  stateCode: string;
}

export interface BillingConfig {
  stateCodes: Record<string, StateInfo>;
  addressData: Record<string, AddressData>;
  taxRate: number;
  defaultConsignerStateCode: string;
  defaultInvoicePrefix: string;
}

// Default invoice items
export const defaultInvoiceItems: ItemRow[] = [
  {
    description: '',
    sac: '9971',
    qty: 1,
    price: 0,
    taxable: 0,
    gst: '18%',
    amount: 0
  }
];

// State codes configuration
export const stateCodes: Record<string, StateInfo> = {
  '07': { name: 'Delhi', abbr: 'DL' },
  '09': { name: 'Uttar Pradesh', abbr: 'UP' },
  '06': { name: 'Haryana', abbr: 'HR' },
  '08': { name: 'Rajasthan', abbr: 'RJ' },
  '03': { name: 'Punjab', abbr: 'PB' },
  '27': { name: 'Maharashtra', abbr: 'MH' },
  '19': { name: 'West Bengal', abbr: 'WB' },
  '10': { name: 'Bihar', abbr: 'BR' },
  '22': { name: 'Chhattisgarh', abbr: 'CG' },
  '30': { name: 'Goa', abbr: 'GA' },
  '24': { name: 'Gujarat', abbr: 'GJ' },
  '01': { name: 'Jammu and Kashmir', abbr: 'JK' },
  '20': { name: 'Jharkhand', abbr: 'JH' },
  '29': { name: 'Karnataka', abbr: 'KA' },
  '32': { name: 'Kerala', abbr: 'KL' },
  '23': { name: 'Madhya Pradesh', abbr: 'MP' },
  '11': { name: 'Nagaland', abbr: 'NL' },
  '21': { name: 'Odisha', abbr: 'OR' },
  '34': { name: 'Puducherry', abbr: 'PY' },
  '33': { name: 'Tamil Nadu', abbr: 'TN' },
  '36': { name: 'Telangana', abbr: 'TG' },
  '05': { name: 'Uttarakhand', abbr: 'UK' },
  '02': { name: 'Himachal Pradesh', abbr: 'HP' },
  '12': { name: 'Manipur', abbr: 'MN' },
  '14': { name: 'Meghalaya', abbr: 'ML' },
  '15': { name: 'Mizoram', abbr: 'MZ' },
  '13': { name: 'Tripura', abbr: 'TR' },
  '16': { name: 'Sikkim', abbr: 'SK' },
  '17': { name: 'Arunachal Pradesh', abbr: 'AR' },
  '18': { name: 'Assam', abbr: 'AS' },
  '25': { name: 'Daman and Diu', abbr: 'DD' },
  '26': { name: 'Dadra and Nagar Haveli', abbr: 'DN' },
  '31': { name: 'Lakshadweep', abbr: 'LD' },
  '35': { name: 'Andaman and Nicobar', abbr: 'AN' },
  '37': { name: 'Andhra Pradesh', abbr: 'AP' },
  '38': { name: 'Ladakh', abbr: 'LA' },
};

// Address data for different parties
export const addressData: Record<string, AddressData> = {
  deputingOffice: {
    name: '[361202] NATIONAL INSURANCE CO. LTD.',
    officeName: 'NATIONAL INSURANCE CO. LTD.',
    officeCode: '361202',
    address: 'Mahaveer Marg, Baraut',
    district: 'Baghpat, Uttar-Pradesh -250611',
    pan: 'AAACN9967E',
    gstin: '09AAACN9967E1Z5',
    state: 'Uttar Pradesh',
    stateCode: '09'
  },
  underwritingOffice: {
    name: '[361203] NATIONAL INSURANCE CO. LTD. (Underwriting)',
    officeName: 'NATIONAL INSURANCE CO. LTD. (Underwriting)',
    officeCode: '361203',
    address: 'Underwriting Office, Sector 18',
    district: 'Noida, Uttar-Pradesh -201301',
    pan: 'AAACN9967E',
    gstin: '09AAACN9967E1Z6',
    state: 'Uttar Pradesh',
    stateCode: '09'
  },
  headOffice: {
    name: '[361201] NATIONAL INSURANCE CO. LTD. (Head Office)',
    officeName: 'NATIONAL INSURANCE CO. LTD. (Head Office)',
    officeCode: '361201',
    address: '3, Middleton Street',
    district: 'Kolkata, West Bengal -700071',
    pan: 'AAACN9967E',
    gstin: '19AAACN9967E1Z7',
    state: 'West Bengal',
    stateCode: '19'
  },
  insured: {
    name: 'ORIENT BELL LIMITED',
    officeName: 'ORIENT BELL LIMITED',
    officeCode: '', // ✅ No code available, keep empty or null
    address: 'Factory: Village Rithona, Tehsil-Behsuma',
    district: 'Meerut, Uttar-Pradesh -250502',
    pan: 'AABCO1234F',
    gstin: '09AABCO1234F1Z8',
    state: 'Uttar Pradesh',
    stateCode: '09'
  }
};

// Billing configuration object
export const billingConfig: BillingConfig = {
  stateCodes,
  addressData,
  taxRate: 18,
  defaultConsignerStateCode: '', // Delhi
  defaultInvoicePrefix: ''
};

// Helper function to generate invoice number
export const generateInvoiceNumber = (prefix: string, sequenceNumber: number): string => {
  return `${prefix}${String(sequenceNumber).padStart(4, '0')}`;
};

// Sample consigner data (your company - TASK Insurance Surveyors)
export const consignerData: AddressData = {
  name: '',
  officeName: '',
  officeCode: '',
  address: '',
  district: '',
  pan: '',
  gstin: '',
  state: '',
  stateCode: ''
};

// Sample case details for testing
export const sampleCaseDetails = {
  claimNumber: '',
  policyNumber: '',
  insuredName: '',
  lossDate: '',
  lossType: '',
  estimatedLoss: '',
  surveyorAssigned: '',
  reportReference: ''
};

// ============================================
// STANDALONE TESTING DATA
// ============================================

/**
 * Sample user data for testing BillingPage as standalone
 */
export const sampleUserData = {
  id: '',
  name: '',
  email: '',
  role: '',
  phone: '',
  license: '',
  department: '',
  designation: '',
  employeeId: '',
  profilePicture: null,
  joinDate: '',
  location: '',
  region: '',
  activeProjects: 0,
  completedProjects: 0,
  creditPoints: 0
};

/**
 * Sample selected case data for testing BillingPage
 */
export const sampleSelectedCase = {
  id: '',
  refNo: '',
  intimationId: '',
  cattleIntimationGenId: 0,

  // Basic Information
  claimNo: '',
  policyNo: '',
  policyType: "",
  insuredName: '',
  insuredAddress: '',
  insuredContact: '',
  insuredEmail: '',

  // Loss Details
  dateOfLoss: '',
  timeOfLoss: '',
  placeOfLoss: '',
  lossType: '',
  causeOfLoss: '',

  // Subject Matter
  subjectMatter: '',
  vehicleNumber: '',
  driverName: '',
  driverLicense: '',

  // Insurance Company Details
  insuranceCompany: '',
  deputingOffice: '',
  underwritingOffice: '',
  surveyRequestDate: '',
  surveyAppointmentDate: '',

  // Surveyor Assignment
  surveyorName: '',
  surveyorLicense: '',
  surveyorContact: '',
  surveyorEmail: '',

  // Assessment Details
  estimatedLoss: 0,
  assessedLoss: 0,
  salvageValue: 0,
  excessAmount: 0,
  netClaimAmount: 0,

  // Report Details
  reportReference: '',
  reportDate: '',
  reportStatus: '',
  reportType: '',

  // Timestamps
  createdAt: '',
  updatedAt: '',
  createdBy: '',

  // Status
  status: '',
  priority: '',
  category: '',

  // Additional fields
  remarks: '',
  attachments: [
  ]
};

/**
 * Sample form data for testing BillingPage
 */
export const sampleFormData = {
  // Claim Intimation Form Data
  intimationType: '',
  intimationDate: '',

  // Insured Details
  insuredName: '',
  insuredAddress: '',
  insuredCity: '',
  insuredState: '',
  insuredPincode: '',
  insuredPhone: '',
  insuredEmail: '',
  insuredPAN: '',
  insuredGSTIN: '',

  // Policy Details
  policyNo: '',
  policyType: "",
  policyStartDate: '',
  policyEndDate: '',
  sumInsured: 0,
  premium: 0,

  // Loss Details
  dateOfLoss: '',
  timeOfLoss: '',
  placeOfLoss: '',
  causeOfLoss: '',
  lossDescription: '',
  estimatedLossAmount: 0,

  // Vehicle/Transit Details
  vehicleNumber: '',
  vehicleType: '',
  driverName: '',
  driverLicense: '',
  driverContact: '',
  transporterName: '',
  consignmentNote: '',

  // Route Details
  fromLocation: '',
  toLocation: '',
  routeDescription: '',

  // Cargo Details
  cargoDescription: '',
  cargoQuantity: '',
  cargoWeight: '',
  cargoValue: 0,
  packingType: '',

  // Investigation Details
  policeStation: '',
  firNumber: '',
  firDate: '',
  witnessDetails: '',

  // Documents Submitted
  documentsSubmitted: [
  ],

  // Survey Details
  surveyRequestedDate: '2025-03-06',
  surveyAppointedDate: '2025-03-07',
  surveyLocation: 'Local Police Station yard - Hapur',
  contactPersonName: 'Mr. Vikram Sharma',
  contactPersonPhone: '+91 9876543210',
  contactPersonDesignation: 'Logistics Manager',

  // Additional Information
  previousClaims: false,
  previousClaimDetails: '',
  specialRemarks: 'Urgent case - High value shipment. Client is a premium customer.',

  // Status & Workflow
  formStatus: 'Submitted',
  currentStage: 'Survey in Progress',
  assignedSurveyor: 'Arun Dev Singh',
  surveyorLicense: 'SLA-72735',

  // Timestamps
  submittedDate: '2025-03-06T11:15:00Z',
  lastModified: '2025-03-13T16:20:00Z'
};
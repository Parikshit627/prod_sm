/**
 * NewCaseWorkflow - TypeScript Types
 * All interfaces and types for the New Case creation workflow
 */

export interface FormData {
  // Survey Details
  surveyType: string;
  selfSurvey: boolean;
  
  // Date of Intimation
  dateOfIntimation: string;
  dateOfloss: string;
  timeOfloss: string;
  department: string;
  
  // Insurer Details
  insurerAbbreviation: string;
  insurerName: string;
  
  // Deputing Office
  deputingOfficeCode: string;
  deputingOfficeName: string;
  deputingOfficeAddress: string;
  
  // Underwriting Office
  underwritingOfficeCode: string;
  underwritingOfficeName: string;
  underwritingOfficeAddress: string;
  
  // Claim & Policy Details
  asset: string; // Subject Matter (Vehicle No)
  policyNo: string;
  claimNo: string;
  policyStartDate: string;
  policyEndDate: string;
  
  // Insured Details
  insuredName: string;
  insuredAddress: string;
  insuredMobile: string;
  insuredEmail: string;
  panNo: string;
  addharNo: string;
  gstNo: string;
  bankName: string;
  accountNo: string;
  ifscCode: string;
  
  // Survey Location Details
  surveyLocationName: string;
  surveyLocationAddress: string;
  surveyLocationMobile: string;
  surveyLocationEmail: string;
  
  // Surveyor Details
  branch: string;
  branchId: string;
  surveyor: string;
  surveyorRegId: string;
  surveyorEmail: string;
  assistantEmail: string;
  officer: string;
  officerRegId: string;
  
  // Amount Details
  estimateAmount: string;
  provisionAmount: string;
}

export interface InsurerData {
  abbreviation: string;
  insurer: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OfficeData {
  office_code: string;
  office_name: string;
  address: string;
}

export interface WorkshopData {
  workshop_name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phnNo: string;
  email: string;
}

export interface BranchData {
  branchGenId: string;
  branchName: string;
}

export interface UserData {
  regId: string;
  fullName: string;
  professionalType: string;
  emailId: string;
}

export interface ValidationErrors {
  asset?: string;
  dateOfloss?: string;
  dateOfIntimation?: string;
  policyEndDate?: string;
  claimNo?: string;
}

export interface DateValidationFlags {
  isWithinStart7Days: boolean;
  isWithinEnd7Days: boolean;
}

console.log('[NewCaseWorkflow/types] Types defined');

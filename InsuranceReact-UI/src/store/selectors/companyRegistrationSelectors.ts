import { RootState } from '../store';
import { CompanyRegistrationState } from '../slices/companyRegistrationSlice';

/**
 * Selectors for company registration Redux state
 * Provides type-safe access to company registration data
 */

/**
 * Get the entire company registration state
 */
export const selectCompanyRegistration = (state: RootState): CompanyRegistrationState => {
  return state.companyRegistration;
};

/**
 * Get loading state
 */
export const selectCompanyRegistrationLoading = (state: RootState): boolean => {
  return state.companyRegistration.isLoading;
};

/**
 * Get error state
 */
export const selectCompanyRegistrationError = (state: RootState): string | null => {
  return state.companyRegistration.error;
};

/**
 * Check if company registration data has been fetched
 */
export const selectCompanyRegistrationFetched = (state: RootState): boolean => {
  return state.companyRegistration.isFetched;
};

/**
 * Get company full name
 */
export const selectCompanyFullName = (state: RootState): string | undefined => {
  return state.companyRegistration.fullName;
};

/**
 * Get company email
 */
export const selectCompanyEmail = (state: RootState): string | undefined => {
  return state.companyRegistration.emailId;
};

/**
 * Get company registration code
 */
export const selectCompanyRegCode = (state: RootState): string | undefined => {
  return state.companyRegistration.regCode;
};

/**
 * Get company registration abbreviation
 */
export const selectCompanyRegAbbreviation = (state: RootState): string | undefined => {
  return state.companyRegistration.regAbbreviation;
};

/**
 * Get company bank details
 */
export const selectCompanyBankDetails = (state: RootState): {
  bankName?: string;
  ifscCode?: string;
  accountNumber?: number;
} => {
  return {
    bankName: state.companyRegistration.bankName,
    ifscCode: state.companyRegistration.ifscCode,
    accountNumber: state.companyRegistration.accountNumber,
  };
};

/**
 * Get company location details
 */
export const selectCompanyLocationDetails = (state: RootState): {
  state?: string;
  district?: string;
  pinCode?: number;
  location?: string;
  landMark?: string;
} => {
  return {
    state: state.companyRegistration.state,
    district: state.companyRegistration.district,
    pinCode: state.companyRegistration.pinCode,
    location: state.companyRegistration.location,
    landMark: state.companyRegistration.landMark,
  };
};

/**
 * Get company logo UUID
 */
export const selectCompanyLogoUUID = (state: RootState): string | undefined => {
  return state.companyRegistration.logoUUID;
};

/**
 * Get company services
 */
export const selectCompanyServices = (state: RootState): string[] | undefined => {
  return state.companyRegistration.service;
};

/**
 * Check if company provides a specific service
 * @param serviceName - The service to check (e.g., "motor", "misc")
 */
export const selectHasService = (serviceName: string) => (state: RootState): boolean => {
  const services = state.companyRegistration.service;
  return services ? services.includes(serviceName) : false;
};

/**
 * Get all company data (non-null values only)
 */
export const selectCompanyData = (state: RootState): Partial<CompanyRegistrationState> => {
  const data: Partial<CompanyRegistrationState> = {};
  
  const registration = state.companyRegistration;
  
  if (registration.fullName) data.fullName = registration.fullName;
  if (registration.emailId) data.emailId = registration.emailId;
  if (registration.phoneNo) data.phoneNo = registration.phoneNo;
  if (registration.companyType) data.companyType = registration.companyType;
  if (registration.panNumber) data.panNumber = registration.panNumber;
  if (registration.bankName) data.bankName = registration.bankName;
  if (registration.ifscCode) data.ifscCode = registration.ifscCode;
  if (registration.accountNumber) data.accountNumber = registration.accountNumber;
  if (registration.gstNumber) data.gstNumber = registration.gstNumber;
  if (registration.state) data.state = registration.state;
  if (registration.district) data.district = registration.district;
  if (registration.pinCode) data.pinCode = registration.pinCode;
  if (registration.location) data.location = registration.location;
  if (registration.logoUUID) data.logoUUID = registration.logoUUID;
  if (registration.service) data.service = registration.service;
  if (registration.regCode) data.regCode = registration.regCode;
  if (registration.regAbbreviation) data.regAbbreviation = registration.regAbbreviation;
  
  return data;
};

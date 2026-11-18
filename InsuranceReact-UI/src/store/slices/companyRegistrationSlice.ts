import { createSlice, PayloadAction } from '@reduxjs/toolkit';

console.log('[companyRegistrationSlice] Initializing company registration slice');

/**
 * Redux slice to store company registration data
 * - Stores company details fetched from the API
 * - Only stores non-null values
 * - Includes loading and error states
 */

export interface CompanyRegistrationState {
  // Loading and error states
  isLoading: boolean;
  error: string | null;
  
  // Company data (only non-null values from API)
  fullName?: string;
  emailId?: string;
  phoneNo?: number;
  otherPhoneNo?: string | number;
  companyType?: string;
  panNumber?: string;
  aadharNumber?: number;
  licenseNumber?: string;
  licenseValidity?: string;
  bankName?: string;
  ifscCode?: string;
  accountNumber?: number;
  gstNumber?: string;
  state?: string;
  district?: string;
  pinCode?: number;
  landMark?: string;
  location?: string;
  logoUUID?: string;
  logoName?: string;
  logoBase64?: string; // Company logo in base64 format
  signUUID?: string;
  signName?: string;
  service?: string[];
  regCode?: string;
  regAbbreviation?: string;
  
  // Metadata
  isFetched: boolean;
}

const initialState: CompanyRegistrationState = {
  isLoading: false,
  error: null,
  isFetched: false,
};

console.log('[companyRegistrationSlice] Initial state:', initialState);

const companyRegistrationSlice = createSlice({
  name: 'companyRegistration',
  initialState,
  reducers: {
    /**
     * Set loading state when fetching company registration data
     */
    setCompanyRegistrationLoading: (state, action: PayloadAction<boolean>) => {
      console.log('[companyRegistrationSlice] Setting loading state:', action.payload);
      state.isLoading = action.payload;
      if (action.payload) {
        state.error = null;
      }
    },

    /**
     * Set error state when API call fails
     */
    setCompanyRegistrationError: (state, action: PayloadAction<string>) => {
      console.log('[companyRegistrationSlice] Setting error:', action.payload);
      state.isLoading = false;
      state.error = action.payload;
    },

    /**
     * Store company registration data (only non-null values)
     * Filters out null, undefined, and empty string values
     * Special handling: licenseNumber and licenseValidity are set to "NA" if null/empty
     */
    setCompanyRegistrationData: (state, action: PayloadAction<Partial<CompanyRegistrationState>>) => {
      console.log('[companyRegistrationSlice] Setting company registration data');
      console.log('[companyRegistrationSlice] Raw data received:', action.payload);
      
      state.isLoading = false;
      state.error = null;
      state.isFetched = true;

      // Filter and store only non-null values
      const data = action.payload;
      
      if (data.fullName) state.fullName = data.fullName;
      if (data.emailId) state.emailId = data.emailId;
      if (data.phoneNo) state.phoneNo = data.phoneNo;
      if (data.otherPhoneNo) {
  state.otherPhoneNo = data.otherPhoneNo;
}
      if (data.companyType) state.companyType = data.companyType;
      if (data.panNumber) state.panNumber = data.panNumber;
      if (data.aadharNumber) state.aadharNumber = data.aadharNumber;
      
      // Special handling for licenseNumber - set to "NA" if null or empty string
      if (data.licenseNumber !== undefined) {
        state.licenseNumber = (data.licenseNumber && data.licenseNumber.trim() !== '') 
          ? data.licenseNumber 
          : 'NA';
        console.log('[companyRegistrationSlice] licenseNumber set to:', state.licenseNumber);
      }
      
      // Special handling for licenseValidity - set to "NA" if null or empty string
      if (data.licenseValidity !== undefined) {
        state.licenseValidity = (data.licenseValidity && data.licenseValidity.trim() !== '') 
          ? data.licenseValidity 
          : 'NA';
        console.log('[companyRegistrationSlice] licenseValidity set to:', state.licenseValidity);
      }
      
      if (data.bankName) state.bankName = data.bankName;
      if (data.ifscCode) state.ifscCode = data.ifscCode;
      if (data.accountNumber) state.accountNumber = data.accountNumber;
      if (data.gstNumber) state.gstNumber = data.gstNumber;
      if (data.state) state.state = data.state;
      if (data.district) state.district = data.district;
      if (data.pinCode) state.pinCode = data.pinCode;
      if (data.landMark) state.landMark = data.landMark;
      if (data.location) state.location = data.location;
      if (data.logoUUID) state.logoUUID = data.logoUUID;
      if (data.logoName) state.logoName = data.logoName;
      if (data.logoBase64) state.logoBase64 = data.logoBase64;
      if (data.signUUID) state.signUUID = data.signUUID;
      if (data.signName) state.signName = data.signName;
      if (data.service && data.service.length > 0) state.service = data.service;
      if (data.regCode) state.regCode = data.regCode;
      if (data.regAbbreviation) state.regAbbreviation = data.regAbbreviation;
      
      console.log('[companyRegistrationSlice] Stored data (non-null values only):', {
        fullName: state.fullName,
        emailId: state.emailId,
        phoneNo: state.phoneNo,
        companyType: state.companyType,
        licenseNumber: state.licenseNumber,
        licenseValidity: state.licenseValidity,
        bankName: state.bankName,
        regCode: state.regCode,
        regAbbreviation: state.regAbbreviation,
        service: state.service,
      });
    },

    /**
     * Clear company registration data
     * Used when user logs out
     */
    clearCompanyRegistrationData: (state) => {
      console.log('[companyRegistrationSlice] Clearing company registration data');
      return initialState;
    },
  },
});

export const {
  setCompanyRegistrationLoading,
  setCompanyRegistrationError,
  setCompanyRegistrationData,
  clearCompanyRegistrationData,
} = companyRegistrationSlice.actions;

export default companyRegistrationSlice.reducer;

console.log('[companyRegistrationSlice] Company registration slice initialized');
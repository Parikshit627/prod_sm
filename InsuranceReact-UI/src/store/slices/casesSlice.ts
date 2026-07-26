import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// API Response structure - using actual field names from the API
interface CaseData {
  sNo?: number;
  creatingDate?: string;
  referenceNo?: string;
  department?: string;
  dateOfloss?: string;
  tat?: string;
  status?: string;
  insurerAbbreviation?: string;
  policyNo?: string;
  insuranceClaimId?: string;
  asset?: string;
  insuredName?: string;
  branch?: string;
  assignTo?: string;
  createdBy?: string;
  [key: string]: any; // Allow additional fields from API
}

// Selected Case Data structure - specific fields for localStorage and Redux
export interface SelectedCaseData {
  insuranceClaimId?: number;
  referenceNo?: string;
  department?: string;
  insurerName?: string;
  asset?: string;
  claimNo?: string;
  surveyor?: string;
  surveyType?: string;
  companyGenId?: string;
}

interface CasesState {
  cases: CaseData[];
  selectedCaseData: SelectedCaseData | null;
}

const initialState: CasesState = {
  cases: [],
  selectedCaseData: null
};

const casesSlice = createSlice({
  name: 'cases',
  initialState,
  reducers: {
    addCases: (state, action: PayloadAction<CaseData[]>) => {
      console.log('[casesSlice] addCases action called');
      console.log('[casesSlice] Payload received:', action.payload);
      console.log('[casesSlice] Number of cases:', action.payload.length);
      state.cases = action.payload;
      console.log('[casesSlice] Cases state updated');
    },
    clearCases: (state) => {
      console.log('[casesSlice] clearCases action called');
      state.cases = [];
      console.log('[casesSlice] Cases state cleared');
    },
    setSelectedCaseData: (state, action: PayloadAction<SelectedCaseData | null>) => {
      console.log('[casesSlice] setSelectedCaseData action called');
      console.log('[casesSlice] Payload received:', action.payload);
      if (action.payload) {
        console.log('[casesSlice] Insurance Claim ID:', action.payload.insuranceClaimId);
        console.log('[casesSlice] Reference No:', action.payload.referenceNo);
        console.log('[casesSlice] Department:', action.payload.department);
        console.log('[casesSlice] Insurer Name:', action.payload.insurerName);
        console.log('[casesSlice] Asset:', action.payload.asset);
        console.log('[casesSlice] Claim No:', action.payload.claimNo);
        console.log('[casesSlice] Surveyor:', action.payload.surveyor);
        console.log('[casesSlice] Survey Type:', action.payload.surveyType);
        console.log('[casesSlice] Company Gen ID:', action.payload.companyGenId);
      }
      state.selectedCaseData = action.payload;
      console.log('[casesSlice] Selected Case Data state updated in Redux');
      console.log('[casesSlice] Current Redux state selectedCaseData:', state.selectedCaseData);
    }
  }
});

export const { addCases, clearCases, setSelectedCaseData } = casesSlice.actions;
export default casesSlice.reducer;
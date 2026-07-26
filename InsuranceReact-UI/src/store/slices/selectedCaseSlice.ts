import { createSlice, PayloadAction } from '@reduxjs/toolkit';

console.log('[selectedCaseSlice] Initializing selected case slice');

// Selected Case Data Structure (from MiscDashboard API Response)
export interface SelectedCaseData {
  // Display fields (from transformed data for table)
  sNo: number;
  intimationOn: string;
  status: string;
  
  // API Response fields (from miscDashboardService.getCattleDashboardData)
  cattleIntimationGenId: number;
  createdDtm: number;
  referenceNo: string;
  dateIntimation: string;
  dateLoss: string;
  placeLoss: string;
  assetDetail: string;
  policyNo: string;
  claimNo: string;
  insurer: string;
  insurerName: string;
  workshopName: string;
  estimatedAmount: number;
  provisionalAmount: number;
  branch: string;
  surveyor: string;
  backOfficer: string;
  createdBy: string;
  currentStatus: number;
  assignTo: string;
  currentStatusDes: string;
  
  // Backwards compatibility (mapped fields)
  refNo: string; // mapped from referenceNo
  staff: string; // mapped from backOfficer
}

interface SelectedCaseState {
  selectedCase: SelectedCaseData | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: SelectedCaseState = {
  selectedCase: null,
  isLoading: false,
  error: null,
};

console.log('[selectedCaseSlice] Initial state:', initialState);

const selectedCaseSlice = createSlice({
  name: 'selectedCase',
  initialState,
  reducers: {
    setSelectedCase: (state, action: PayloadAction<SelectedCaseData>) => {
      console.log('[selectedCaseSlice] setSelectedCase action called');
      console.log('[selectedCaseSlice] Payload received:', action.payload);
      
      if (action.payload) {
        console.log('[selectedCaseSlice] Reference No:', action.payload.refNo);
        console.log('[selectedCaseSlice] Cattle Intimation Gen ID:', action.payload.cattleIntimationGenId);
        console.log('[selectedCaseSlice] Policy No:', action.payload.policyNo);
        console.log('[selectedCaseSlice] Claim No:', action.payload.claimNo);
        console.log('[selectedCaseSlice] Insurer Name:', action.payload.insurerName);
        console.log('[selectedCaseSlice] Status:', action.payload.status);
      }
      
      state.selectedCase = action.payload;
      state.error = null;
      console.log('[selectedCaseSlice] Selected case state updated in Redux');
    },
    
    clearSelectedCase: (state) => {
      console.log('[selectedCaseSlice] clearSelectedCase action called');
      state.selectedCase = null;
      state.error = null;
      console.log('[selectedCaseSlice] Selected case state cleared');
    },
    
    setLoading: (state, action: PayloadAction<boolean>) => {
      console.log('[selectedCaseSlice] setLoading action called:', action.payload);
      state.isLoading = action.payload;
    },
    
    setError: (state, action: PayloadAction<string | null>) => {
      console.log('[selectedCaseSlice] setError action called:', action.payload);
      state.error = action.payload;
    },
  },
});

console.log('[selectedCaseSlice] Selected case slice created successfully');

export const { 
  setSelectedCase, 
  clearSelectedCase, 
  setLoading, 
  setError 
} = selectedCaseSlice.actions;

export default selectedCaseSlice.reducer;
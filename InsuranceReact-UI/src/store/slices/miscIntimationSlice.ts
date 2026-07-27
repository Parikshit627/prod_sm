import { createSlice, PayloadAction } from '@reduxjs/toolkit';

console.log('[miscIntimationSlice] Initializing misc intimation slice');

// Office Details Data Structure
export interface OfficeDetails {
  pincode: number;
  office_name: string;
  address: string;
  city: string;
  gstn: string;
  office_code: string;
  insurer_abbreviation: string;
  insurer_name: string;
  state: string;
  state_code: number;
  sr: number;
}

// Cattle Comments Model
interface CattleCommentModel {
  timeAdded: string;
  comments: string;
}

// Cattle Intimation Metadata
interface CattleIntimationMetadata {
  cattleIntimationGenId: number;
  referenceNo: string;
  companyGenId: string;
  createdBy: string;
  updatedBy: string | null;
}

// Cattle Intimation Details Data Structure
export interface CattleIntimationDetails {
  nonMotorType: string;
  surveyType: string;
  dateIntimation: string;
  dateLoss: string;
  placeOfLoss: string;
  lossTime: string;                            // ← ADD
  dateSurvey: string;                          // ← ADD
  assetDetail: string;
  policyStart: string;
  policyTime: string;
  policyEnd: string;
  policyNo: string;
  claimNo: string;
  tempRefNo: string;
  insurer: string;
  insurerName: string;
  deputingOffice: string;
  deputingOfficeName: string;
  insuranceGenId?: number | string;
  cattleIntimationGenId?: number | string;
  deputingAddress: string;
  underwritingOffice: string;
  underwritingOfficeName: string;
  underwritingAddress: string;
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
  estimateDate: string;
  estimatedAmount: number;
  provisionalAmount: number;
  branch: string;
  surveyor: string;
  surveyorMobile: string;
  surveyorEmail: string;
  surveyorSignUUID: string;
  backOfficer: string;
  backOfficerMobile: string;
  backOfficerEmail: string;
  currentStatus?: number;
  currentStatusDes?: string;
  cattleCommentsModel: CattleCommentModel[];
  metaData: CattleIntimationMetadata;
}

interface MiscIntimationState {
  cattleIntimationDetails: CattleIntimationDetails | null;
  nonMotorType: string | null;
  activeType: string | null;
  selectedDeputingOffice: OfficeDetails | null;
  isLoading: boolean;
  error: string | null;
  statusRefreshTrigger: number; // Increments to trigger status refresh in MiscTabBar
}

const initialState: MiscIntimationState = {
  cattleIntimationDetails: null,
  nonMotorType: null,
  activeType: null,
  selectedDeputingOffice: null,
  isLoading: false,
  error: null,
  statusRefreshTrigger: 0,
};

console.log('[miscIntimationSlice] Initial state:', initialState);

const miscIntimationSlice = createSlice({
  name: 'miscIntimation',
  initialState,
  reducers: {
    setCattleIntimationDetails: (state, action: PayloadAction<CattleIntimationDetails>) => {
      console.log('[miscIntimationSlice] setCattleIntimationDetails action called');
      console.log('[miscIntimationSlice] Payload received:', action.payload);

      if (action.payload) {
        console.log('[miscIntimationSlice] Reference No:', action.payload.metaData?.referenceNo);
        console.log('[miscIntimationSlice] Cattle Intimation Gen ID:', action.payload.metaData?.cattleIntimationGenId);
        console.log('[miscIntimationSlice] Policy No:', action.payload.policyNo);
        console.log('[miscIntimationSlice] Claim No:', action.payload.claimNo);
        console.log('[miscIntimationSlice] Insured Name:', action.payload.insuredName);
        console.log('[miscIntimationSlice] Surveyor Sign UUID:', action.payload.surveyorSignUUID);
        console.log('[miscIntimationSlice] Created By:', action.payload.metaData?.createdBy);
      }

      state.cattleIntimationDetails = action.payload;
      state.error = null;
      console.log('[miscIntimationSlice] Cattle intimation details state updated in Redux');
    },
    setNonMotorType: (state, action: PayloadAction<string | null>) => {
      console.log('[miscIntimationSlice] setNonMotorType:', action.payload);
      state.nonMotorType = action.payload;
    },

    setActiveType: (state, action: PayloadAction<string | null>) => {
      console.log('[miscIntimationSlice] setActiveType:', action.payload);
      state.activeType = action.payload;
    },

    clearCattleIntimationDetails: (state) => {
      console.log('[miscIntimationSlice] clearCattleIntimationDetails action called');
      state.cattleIntimationDetails = null;
      state.error = null;
      console.log('[miscIntimationSlice] Cattle intimation details state cleared');
    },

    setSelectedDeputingOffice: (state, action: PayloadAction<OfficeDetails | null>) => {
      console.log('[miscIntimationSlice] setSelectedDeputingOffice action called');
      console.log('[miscIntimationSlice] Selected deputing office payload received:');

      if (action.payload) {
        console.log('[miscIntimationSlice] Complete selected deputing office data:');
        console.log('[miscIntimationSlice]   - SR:', action.payload.sr);
        console.log('[miscIntimationSlice]   - Office Code:', action.payload.office_code);
        console.log('[miscIntimationSlice]   - Office Name:', action.payload.office_name);
        console.log('[miscIntimationSlice]   - Address:', action.payload.address);
        console.log('[miscIntimationSlice]   - City:', action.payload.city);
        console.log('[miscIntimationSlice]   - State:', action.payload.state);
        console.log('[miscIntimationSlice]   - State Code:', action.payload.state_code);
        console.log('[miscIntimationSlice]   - Pincode:', action.payload.pincode);
        console.log('[miscIntimationSlice]   - GSTN:', action.payload.gstn);
        console.log('[miscIntimationSlice]   - Insurer Abbreviation:', action.payload.insurer_abbreviation);
        console.log('[miscIntimationSlice]   - Insurer Name:', action.payload.insurer_name);
        console.log('[miscIntimationSlice] Full object:', JSON.stringify(action.payload, null, 2));
      } else {
        console.log('[miscIntimationSlice] Payload is null - clearing selected deputing office');
      }

      state.selectedDeputingOffice = action.payload;
      console.log('[miscIntimationSlice] Selected deputing office state updated in Redux');
    },

    clearSelectedDeputingOffice: (state) => {
      console.log('[miscIntimationSlice] clearSelectedDeputingOffice action called');
      state.selectedDeputingOffice = null;
      console.log('[miscIntimationSlice] Selected deputing office state cleared');
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      console.log('[miscIntimationSlice] setLoading action called:', action.payload);
      state.isLoading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      console.log('[miscIntimationSlice] setError action called:', action.payload);
      state.error = action.payload;
    },

    incrementStatusRefreshTrigger: (state) => {
      console.log('[miscIntimationSlice] incrementStatusRefreshTrigger action called');
      state.statusRefreshTrigger += 1;
      console.log('[miscIntimationSlice] Status refresh trigger incremented to:', state.statusRefreshTrigger);
    },
  },
});

console.log('[miscIntimationSlice] Misc intimation slice created successfully');

export const {
  setCattleIntimationDetails,
  clearCattleIntimationDetails,
  setSelectedDeputingOffice,
  clearSelectedDeputingOffice,
  setLoading,
  setError,
  incrementStatusRefreshTrigger,
  setNonMotorType,
  setActiveType
} = miscIntimationSlice.actions;

export default miscIntimationSlice.reducer;
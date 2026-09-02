import { createSlice, PayloadAction } from '@reduxjs/toolkit';

console.log('[Redux - incidentDetailSlice.ts] Initializing incident detail slice');

/**
 * Intimation Data Interface (Read-only fields)
 */
export interface IntimationData {
  department: string;
  nonMotorType: string;
  surveyType: string;
  dateOfIntimation: string;
  dateOfLoss: string;
  placeOfLoss: string;
  assetDetail: string;
  insurerName: string;
  insuredName: string;
  mobileNo: string;
  estimatedLossAmount: string;
  provisionalAmount: string;
  reinstatementWith: string;
  reinstatementMobile: string;
  reinstatementEmail: string;
}

/**
 * Form Data Interface (Editable fields)
 */
export interface FormData {
  // Additional Details fields (16-30)
  financeBank: string;
  policyType: string;
  subjectMatter: string;
  endorsement: string;
  totalSumInsured: string;
  relevantSumInsured: string;
  proposalAssetSrNo: string;
  lossRevealedDate: string;
  personAtLoss: string;
  witnessAtLoss: string;
  surveyLocation: string;
  representativeAtSurvey: string;
  firStatus: string;
  otherAuthority: string;
  purposeOfLivestock: string;
  numberOfLivestock: string;

  // Livestock/Cattle Detail fields (31-56)
  healthCertificateDate: string;
  healthCertificateNo: string;
  valueInHealthCertificate: string;
  treatmentByDoctor: string;
  doctorName: string;
  diseaseStartOn: string;
  treatmentDetails: string;
  postMortemHeldBy: string;
  postMortemDoctorName: string;
  dateTimeDeath: string;
  postMortemHeld: string;
  identificationTagNo: string;
  identificationTagIntact: string;
  breed: string;
  age: string;
  colour: string;
  horns: string;
  marks: string;
  condition: string;
  milkAtStart: string;
  milk2MonthBefore: string;
  milkAtDeath: string;
  valuationByDoctor: string;
  marketValueAtLoss: string;
  disposalMethod: string;
  causeOfLossByDoctor: string;

  // ==========================================================================
  // NEW: MARINE CARGO CLAIM DATA FIELDS
  // ==========================================================================
  modeOfTransit: string;
  consignmentNoteNo: string;
  consignmentNoteDate: string;
  vesselVehicleNo: string;
  portOfLoading: string;
  portOfDischarge: string;
  natureOfLossCargo: string;
  cargoDamageDetails: string;
}

/**
 * Progress Tracking Interface
 */
export interface ProgressTracking {
  overall: number;
  additional: number;
  livestock: number;
}

/**
 * Complete Incident Detail State
 */
export interface IncidentDetailState {
  intimationData: IntimationData;
  formData: FormData;
  progress: ProgressTracking;
  isComplete: boolean;
  lastSaved: string | null;
  isDirty: boolean; // Track if form has unsaved changes
}

/**
 * Initial State with Empty Values
 */
const initialState: IncidentDetailState = {
  intimationData: {
    department: '',
    nonMotorType: '',
    surveyType: '',
    dateOfIntimation: '',
    dateOfLoss: '',
    placeOfLoss: '',
    assetDetail: '',
    insurerName: '',
    insuredName: '',
    mobileNo: '',
    estimatedLossAmount: '',
    provisionalAmount: '',
    reinstatementWith: '',
    reinstatementMobile: '',
    reinstatementEmail: '',
  },
  formData: {
    financeBank: '',
    policyType: '',
    subjectMatter: '',
    endorsement: '',
    totalSumInsured: '',
    relevantSumInsured: '',
    proposalAssetSrNo: '',
    lossRevealedDate: '',
    personAtLoss: '',
    witnessAtLoss: '',
    surveyLocation: '',
    representativeAtSurvey: '',
    firStatus: '',
    otherAuthority: '',
    purposeOfLivestock: '',
    numberOfLivestock: '',
    healthCertificateDate: '',
    healthCertificateNo: '',
    valueInHealthCertificate: '',
    treatmentByDoctor: '',
    doctorName: '',
    diseaseStartOn: '',
    treatmentDetails: '',
    postMortemHeldBy: '',
    postMortemDoctorName: '',
    dateTimeDeath: '',
    postMortemHeld: '',
    identificationTagNo: '',
    identificationTagIntact: '',
    breed: '',
    age: '',
    colour: '',
    horns: '',
    marks: '',
    condition: '',
    milkAtStart: '',
    milk2MonthBefore: '',
    milkAtDeath: '',
    valuationByDoctor: '',
    marketValueAtLoss: '',
    disposalMethod: '',
    causeOfLossByDoctor: '',
    
    // ==========================================================================
    // INITIALIZATION: NEW MARINE CARGO FIELDS
    // ==========================================================================
    modeOfTransit: '',
    consignmentNoteNo: '',
    consignmentNoteDate: '',
    vesselVehicleNo: '',
    portOfLoading: '',
    portOfDischarge: '',
    natureOfLossCargo: '',
    cargoDamageDetails: '',
  },
  progress: {
    overall: 0,
    additional: 0,
    livestock: 0,
  },
  isComplete: false,
  lastSaved: null,
  isDirty: false,
};

/**
 * Payload for Saving Complete Form
 */
export interface SaveIncidentDetailPayload {
  intimationData: IntimationData;
  formData: FormData;
  progress: ProgressTracking;
  isComplete: boolean;
}

/**
 * Incident Detail Redux Slice
 */
const incidentDetailSlice = createSlice({
  name: 'incidentDetail',
  initialState,
  reducers: {
    /**
     * Set Intimation Data (Read-only fields)
     */
    setIntimationData: (state, action: PayloadAction<IntimationData>) => {
      console.log('[incidentDetailSlice] Setting intimation data:', action.payload);
      state.intimationData = action.payload;
      state.isDirty = true;
    },

    /**
     * Update Form Data (Editable fields)
     */
    updateFormData: (state, action: PayloadAction<Partial<FormData>>) => {
      console.log('[incidentDetailSlice] Updating form data:', action.payload);
      state.formData = { ...state.formData, ...action.payload };
      state.isDirty = true;
    },

    /**
     * Set Single Form Field
     */
    setFormField: (state, action: PayloadAction<{ field: keyof FormData; value: string }>) => {
      console.log('[incidentDetailSlice] Setting form field:', action.payload.field, '=', action.payload.value);
      state.formData[action.payload.field] = action.payload.value;
      state.isDirty = true;
    },

    /**
     * Update Progress Tracking
     */
    updateProgress: (state, action: PayloadAction<ProgressTracking>) => {
      console.log('[incidentDetailSlice] Updating progress:', action.payload);
      state.progress = action.payload;
      state.isComplete = action.payload.overall === 100;
    },

    /**
     * Save Complete Incident Detail (Main Save Action)
     */
    saveIncidentDetail: (state, action: PayloadAction<SaveIncidentDetailPayload>) => {
      console.log('[incidentDetailSlice] === SAVING INCIDENT DETAIL ===');
      console.log('[incidentDetailSlice] Intimation Data:', action.payload.intimationData);
      console.log('[incidentDetailSlice] Form Data:', action.payload.formData);
      console.log('[incidentDetailSlice] Progress:', action.payload.progress);
      console.log('[incidentDetailSlice] Is Complete:', action.payload.isComplete);

      state.intimationData = action.payload.intimationData;
      state.formData = action.payload.formData;
      state.progress = action.payload.progress;
      state.isComplete = action.payload.isComplete;
      state.lastSaved = new Date().toISOString();
      state.isDirty = false;

      console.log('[incidentDetailSlice] Saved successfully at:', state.lastSaved);
      console.log('[incidentDetailSlice] =============================');
    },

    /**
     * Reset Form Data (Clear editable fields)
     */
    resetFormData: (state) => {
      console.log('[incidentDetailSlice] Resetting form data');
      state.formData = initialState.formData;
      state.progress = initialState.progress;
      state.isComplete = false;
      state.isDirty = false;
    },

    /**
     * Reset All (Complete reset including intimation)
     */
    resetAll: (state) => {
      console.log('[incidentDetailSlice] Resetting all incident detail data');
      return initialState;
    },

    /**
     * Load Saved Data (For editing existing incidents)
     */
    loadIncidentDetail: (state, action: PayloadAction<SaveIncidentDetailPayload>) => {
      console.log('[incidentDetailSlice] Loading incident detail data:', action.payload);
      state.intimationData = action.payload.intimationData;
      state.formData = action.payload.formData;
      state.progress = action.payload.progress;
      state.isComplete = action.payload.isComplete;
      state.isDirty = false;
    },

    /**
     * Mark as Clean (Remove dirty flag without saving)
     */
    markAsClean: (state) => {
      console.log('[incidentDetailSlice] Marking form as clean (no unsaved changes)');
      state.isDirty = false;
    },
  },
});

console.log('[Redux - incidentDetailSlice.ts] Incident detail slice created successfully');

// Export actions
export const {
  setIntimationData,
  updateFormData,
  setFormField,
  updateProgress,
  saveIncidentDetail,
  resetFormData,
  resetAll,
  loadIncidentDetail,
  markAsClean,
} = incidentDetailSlice.actions;

// Export reducer
export default incidentDetailSlice.reducer;
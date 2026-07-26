import { createSlice, PayloadAction } from '@reduxjs/toolkit';

console.log('[Redux - surveyDatePhotoTakenSlice.ts] Initializing survey date photo taken slice');

interface SurveyDatePhotoTakenState {
  surveyDatePhotoTaken: string | null;
}

console.log('[Redux - surveyDatePhotoTakenSlice.ts] State interface created');

const initialState: SurveyDatePhotoTakenState = {
  surveyDatePhotoTaken: null,
};

console.log('[Redux - surveyDatePhotoTakenSlice.ts] Initial state:', initialState);

const surveyDatePhotoTakenSlice = createSlice({
  name: 'surveyDatePhotoTaken',
  initialState,
  reducers: {
    setSurveyDatePhotoTaken: (state, action: PayloadAction<string>) => {
      console.log('[Redux - surveyDatePhotoTakenSlice] Setting survey date photo taken:', action.payload);
      state.surveyDatePhotoTaken = action.payload;
    },
    clearSurveyDatePhotoTaken: (state) => {
      console.log('[Redux - surveyDatePhotoTakenSlice] Clearing survey date photo taken');
      state.surveyDatePhotoTaken = null;
    },
  },
});

console.log('[Redux - surveyDatePhotoTakenSlice.ts] Slice created with actions:', Object.keys(surveyDatePhotoTakenSlice.actions));

export const { setSurveyDatePhotoTaken, clearSurveyDatePhotoTaken } = surveyDatePhotoTakenSlice.actions;
export default surveyDatePhotoTakenSlice.reducer;

console.log('[Redux - surveyDatePhotoTakenSlice.ts] Reducer and actions exported');

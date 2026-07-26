import { createSlice, PayloadAction } from '@reduxjs/toolkit';

console.log('[Redux - photoTakenSurveyAddressSlice.ts] Initializing photo taken survey address slice');

interface PhotoTakenSurveyAddressState {
  photoTakenSurveyAddress: string | null;
}

console.log('[Redux - photoTakenSurveyAddressSlice.ts] State interface created');

const initialState: PhotoTakenSurveyAddressState = {
  photoTakenSurveyAddress: null,
};

console.log('[Redux - photoTakenSurveyAddressSlice.ts] Initial state:', initialState);

const photoTakenSurveyAddressSlice = createSlice({
  name: 'photoTakenSurveyAddress',
  initialState,
  reducers: {
    setPhotoTakenSurveyAddress: (state, action: PayloadAction<string>) => {
      console.log('[Redux - photoTakenSurveyAddressSlice] Setting photo taken survey address:', action.payload);
      state.photoTakenSurveyAddress = action.payload;
    },
    clearPhotoTakenSurveyAddress: (state) => {
      console.log('[Redux - photoTakenSurveyAddressSlice] Clearing photo taken survey address');
      state.photoTakenSurveyAddress = null;
    },
  },
});

console.log('[Redux - photoTakenSurveyAddressSlice.ts] Slice created with actions:', Object.keys(photoTakenSurveyAddressSlice.actions));

export const { setPhotoTakenSurveyAddress, clearPhotoTakenSurveyAddress } = photoTakenSurveyAddressSlice.actions;
export default photoTakenSurveyAddressSlice.reducer;

console.log('[Redux - photoTakenSurveyAddressSlice.ts] Reducer and actions exported');

import { RootState } from '../store';

console.log('[Redux - photoTakenSurveyAddressSelectors.ts] Initializing photo taken survey address selectors');

/**
 * Selector to get the photo taken survey address from Redux state
 */
export const selectPhotoTakenSurveyAddress = (state: RootState): string | null => {
  console.log('[Redux - photoTakenSurveyAddressSelectors] Selecting photo taken survey address:', state.photoTakenSurveyAddress.photoTakenSurveyAddress);
  return state.photoTakenSurveyAddress.photoTakenSurveyAddress;
};

console.log('[Redux - photoTakenSurveyAddressSelectors.ts] Photo taken survey address selectors initialized successfully');

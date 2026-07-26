import { RootState } from '../store';

console.log('[Redux - surveyDatePhotoTakenSelectors.ts] Initializing survey date photo taken selectors');

/**
 * Selector to get the survey date photo taken from Redux state
 */
export const selectSurveyDatePhotoTaken = (state: RootState): string | null => {
  console.log('[Redux - surveyDatePhotoTakenSelectors] Selecting survey date photo taken:', state.surveyDatePhotoTaken.surveyDatePhotoTaken);
  return state.surveyDatePhotoTaken.surveyDatePhotoTaken;
};

/**
 * Helper function to convert ISO date string to DD/MM/YYYY format
 */
export const formatDateToDDMMYYYY = (isoDate: string | null): string => {
  if (!isoDate || isoDate.trim() === '') {
    console.log('[Redux - surveyDatePhotoTakenSelectors] No date to format, returning empty string');
    return '';
  }

  try {
    console.log('[Redux - surveyDatePhotoTakenSelectors] Formatting date:', isoDate);
    const date = new Date(isoDate);

    if (isNaN(date.getTime())) {
      console.error('[Redux - surveyDatePhotoTakenSelectors] Invalid date:', isoDate);
      return '';
    }

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    const formattedDate = `${day}/${month}/${year}`;
    console.log('[Redux - surveyDatePhotoTakenSelectors] Formatted date:', formattedDate);
    return formattedDate;
  } catch (error) {
    console.error('[Redux - surveyDatePhotoTakenSelectors] Error formatting date:', error);
    return '';
  }
};

/**
 * Selector to get the survey date photo taken formatted as DD/MM/YYYY
 */
export const selectSurveyDatePhotoTakenFormatted = (state: RootState): string => {
  console.log('[Redux - surveyDatePhotoTakenSelectors] Selecting formatted survey date photo taken');
  const isoDate = state.surveyDatePhotoTaken.surveyDatePhotoTaken;
  return formatDateToDDMMYYYY(isoDate);
};

console.log('[Redux - surveyDatePhotoTakenSelectors.ts] Survey date photo taken selectors initialized successfully');

import { store } from '../../store/store';
import { selectCattleIntimationDetails, selectSelectedDeputingOffice } from '../../store/selectors/miscIntimationSelectors';
import { selectFormData } from '../../store/selectors/incidentDetailSelectors';
import { selectLossData } from '../../store/selectors/actualTimeOfLossSelectors';
import { formatDateToDDMMYYYY, selectSurveyDatePhotoTakenFormatted } from '../../store/selectors/surveyDatePhotoTakenSelectors';
import { selectPhotoTakenSurveyAddress } from '../../store/selectors/photoTakenSurveyAddressSelectors';

console.log('[shortcutSwapper] Initializing shortcut swapper helper function');

/**
 * Swaps predefined keywords in a string with actual data from Redux state
 * 
 * @param inputString - The string containing keywords to be replaced
 * @returns The string with all keywords replaced with actual data from Redux
 * 
 * Keywords and their data sources:
 * - OWNER_NAME → Insurer Name (intimation redux)
 * - SURVEYOR_NAME → Representative at Survey (incident redux)
 * - SURVEYOR_NUMBER → Insurer phone (intimation redux)
 * - REPORTING_TIME → Actual Time of Loss (from About Policy)
 * - ENTER_AMOUNT → Estimated amount (from intimation redux)
 * - REPRESENTATIVE_NAME → Insurer Name (intimation redux)
 * - REPRESENTATIVE_NUMBER → Insurer number (intimation redux)
 * - OFFICE_NAME → Deputing office name (intimation redux)
 * - ENTER_OFFICE_ADDRESS → Deputing office address (intimation redux)
 * - LOSS_DATE → Loss Revealed Date (from actualTimeOfLossSelectors redux)
 * - LOSS_TIME → Time (from actualTimeOfLossSelectors redux)
 * - INSTRUCTIONS_DATE → Survey Date Photo Taken (from surveyDatePhotoTaken redux) in DD/MM/YYYY
 * - SURVEY_DATE → Survey Date Photo Taken (from surveyDatePhotoTaken redux) in DD/MM/YYYY
 * - INSURED_LOCATION → Survey Address from Photo Taken (from photoTakenSurveyAddress redux)
 */
export const shortcutSwapper = (inputString: string): string => {
  console.log('[shortcutSwapper] Starting shortcut swap process');
  console.log('[shortcutSwapper] Input string:', inputString);

  // Get current Redux state
  const state = store.getState();
  console.log('[shortcutSwapper] Retrieved Redux state');

  // Get data from Redux selectors
  const cattleIntimationDetails = selectCattleIntimationDetails(state);
  const selectedDeputingOffice = selectSelectedDeputingOffice(state);
  const formData = selectFormData(state);
  const lossData = selectLossData(state);
  const surveyDatePhotoTaken = selectSurveyDatePhotoTakenFormatted(state);
  const photoTakenSurveyAddress = selectPhotoTakenSurveyAddress(state);

  console.log('[shortcutSwapper] Data from Redux:');
  console.log('[shortcutSwapper] - Cattle Intimation Details:', cattleIntimationDetails);
  console.log('[shortcutSwapper] - Selected Deputing Office:', selectedDeputingOffice);
  console.log('[shortcutSwapper] - Form Data:', formData);
  console.log('[shortcutSwapper] - Loss Data:', lossData);
  console.log('[shortcutSwapper] - Survey Date Photo Taken (Formatted):', surveyDatePhotoTaken);
  console.log('[shortcutSwapper] - Photo Taken Survey Address:', photoTakenSurveyAddress);

  // Create a mapping of keywords to their replacement values
  const replacements: { [key: string]: string } = {
    'OWNER_NAME': cattleIntimationDetails?.insuredName || '',
    'INSURED_NAME': cattleIntimationDetails?.insuredName || '',
    'SURVEYOR_NAME': formData?.representativeAtSurvey || '',
    'SURVEYOR_NUMBER': cattleIntimationDetails?.insuredMobile || '',
    'REPORTING_TIME': lossData?.actualTimeOfLoss || '',
    'ENTER_AMOUNT': cattleIntimationDetails?.estimatedAmount?.toString() || '',
    'REPRESENTATIVE_NAME': cattleIntimationDetails?.insuredName || '',
    'REPRESENTATIVE_NUMBER': cattleIntimationDetails?.insuredMobile || '',
    'OFFICE_NAME': selectedDeputingOffice?.office_name || cattleIntimationDetails?.deputingOfficeName || '',
    'ENTER_OFFICE_ADDRESS': selectedDeputingOffice?.address || cattleIntimationDetails?.deputingAddress || '',
    'LOSS_DATE': lossData?.lossRevealedDate || '',
    'LOSS_TIME': lossData?.actualTimeOfLoss || '',
    'INSTRUCTIONS_DATE': formatDateToDDMMYYYY(cattleIntimationDetails?.dateIntimation || "") || '',
    'SURVEY_dATE': surveyDatePhotoTaken || '',
    'VISIT_DATE': surveyDatePhotoTaken || '',
    'INSURED_LOCATION': photoTakenSurveyAddress || '',
    "Enter_Company_Name": selectedDeputingOffice?.office_name || cattleIntimationDetails?.deputingOfficeName || '',
    "Enter_Company_Address": selectedDeputingOffice?.address || cattleIntimationDetails?.deputingAddress || '',
    "ENTER_DATE_ABOUT_POLICY": formatDateToDDMMYYYY(cattleIntimationDetails?.dateIntimation || "") || '',
  };

  console.log('[shortcutSwapper] Replacement mapping created:');
  Object.entries(replacements).forEach(([key, value]) => {
    console.log(`[shortcutSwapper]   ${key} → "${value}"`);
  });

  // Perform replacements
  let resultString = inputString;
  let replacementCount = 0;

  Object.entries(replacements).forEach(([keyword, replacement]) => {
    // Check if the keyword exists in the string before replacing
    if (resultString.includes(keyword)) {
      console.log(`[shortcutSwapper] Found keyword: ${keyword}, replacing with: "${replacement}"`);

      // Use a global regex to replace all occurrences of the keyword
      const regex = new RegExp(keyword, 'g');
      const matches = resultString.match(regex);
      const occurrences = matches ? matches.length : 0;

      resultString = resultString.replace(regex, replacement);
      replacementCount += occurrences;

      console.log(`[shortcutSwapper] Replaced ${occurrences} occurrence(s) of ${keyword}`);
    }
  });

  console.log(`[shortcutSwapper] Total replacements made: ${replacementCount}`);
  console.log('[shortcutSwapper] Result string:', resultString);
  console.log('[shortcutSwapper] Shortcut swap process completed');

  return resultString;
};

  console.log('[shortcutSwapper] Shortcut swapper helper function initialized successfully');
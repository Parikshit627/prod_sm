import { RootState } from '../store';

console.log('[selectedCaseSelectors] Initializing selected case selectors');

/**
 * Select the entire selected case state
 */
export const selectSelectedCaseState = (state: RootState) => {
  console.log('[selectedCaseSelectors] selectSelectedCaseState called');
  return state.selectedCase;
};

/**
 * Select the selected case data
 */
export const selectSelectedCase = (state: RootState) => {
  console.log('[selectedCaseSelectors] selectSelectedCase called');
  const selectedCase = state.selectedCase.selectedCase;
  console.log('[selectedCaseSelectors] Selected case:', selectedCase);
  return selectedCase;
};

/**
 * Select the loading state
 */
export const selectSelectedCaseLoading = (state: RootState) => {
  console.log('[selectedCaseSelectors] selectSelectedCaseLoading called');
  return state.selectedCase.isLoading;
};

/**
 * Select the error state
 */
export const selectSelectedCaseError = (state: RootState) => {
  console.log('[selectedCaseSelectors] selectSelectedCaseError called');
  return state.selectedCase.error;
};

/**
 * Select the cattle intimation gen ID from the selected case
 */
export const selectCattleIntimationGenId = (state: RootState) => {
  console.log('[selectedCaseSelectors] selectCattleIntimationGenId called');
  const genId = state.selectedCase.selectedCase?.cattleIntimationGenId;
  console.log('[selectedCaseSelectors] Cattle Intimation Gen ID:', genId);
  return genId;
};

/**
 * Select the reference number from the selected case
 */
export const selectRefNo = (state: RootState) => {
  console.log('[selectedCaseSelectors] selectRefNo called');
  const refNo = state.selectedCase.selectedCase?.refNo;
  console.log('[selectedCaseSelectors] Reference No:', refNo);
  return refNo;
};

console.log('[selectedCaseSelectors] Selected case selectors loaded');

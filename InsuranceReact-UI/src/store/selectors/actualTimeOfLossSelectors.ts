import { RootState } from '../store';

console.log('[Redux - actualTimeOfLossSelectors.ts] Initializing actual time of loss selectors');

/**
 * Selector to get the actual time of loss from Redux state
 */
export const selectActualTimeOfLoss = (state: RootState): string | null => {
  console.log('[Redux - actualTimeOfLossSelectors] Selecting actual time of loss:', state.actualTimeOfLoss.actualTimeOfLoss);
  return state.actualTimeOfLoss.actualTimeOfLoss;
};

/**
 * Selector to get the loss revealed date from Redux state
 */
export const selectLossRevealedDate = (state: RootState): string | null => {
  console.log('[Redux - actualTimeOfLossSelectors] Selecting loss revealed date:', state.actualTimeOfLoss.lossRevealedDate);
  return state.actualTimeOfLoss.lossRevealedDate;
};

/**
 * Selector to get all loss data from Redux state
 */
export const selectLossData = (state: RootState) => {
  console.log('[Redux - actualTimeOfLossSelectors] Selecting all loss data:', state.actualTimeOfLoss);
  return {
    actualTimeOfLoss: state.actualTimeOfLoss.actualTimeOfLoss,
    lossRevealedDate: state.actualTimeOfLoss.lossRevealedDate,
  };
};

console.log('[Redux - actualTimeOfLossSelectors.ts] Actual time of loss selectors initialized successfully');
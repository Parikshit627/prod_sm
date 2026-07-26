/**
 * Redux Store - Central Export
 * Import everything you need from this single file
 */

// Store configuration
export { store } from './store';
export type { RootState, AppDispatch } from './store';

// Typed hooks
export { useAppDispatch, useAppSelector } from './hooks';

// User slice exports
export {
  setUserLoginInfo,
  updateUserCredit,
  logout,
  setAuthenticated
} from './slices/userSlice';

export type { UserLoginInfo } from './slices/userSlice';

// User selectors
export {
  selectUserLoginInfo,
  selectIsAuthenticated,
  selectUserName,
  selectUserCredit,
  selectUserTat,
  selectEfficiencyId,
  selectCompanyRegGenId
} from './selectors/userSelectors';

// Map Snapshot actions
export {
  setMapSnapshot,
  updateCoordinates,
  clearMapSnapshot
} from './slices/mapSnapshotSlice';

// Misc Intimation selectors
export {
  selectCattleIntimationDetails,
  selectSelectedDeputingOffice,
  selectReferenceNo,
  selectCattleIntimationGenIdFromMisc,
  selectCompanyGenId,
  selectAssetDetail,
  selectMiscIntimationLoading,
  selectMiscIntimationError,
  selectPolicyPeriod,
  selectFormattedDateOfLoss,
  selectFormattedDateOfIntimation,
  selectIsPolicyActive
} from './selectors/miscIntimationSelectors';

console.log('[Redux - index.ts] Redux exports configured');
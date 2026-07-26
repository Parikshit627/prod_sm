import { RootState } from '../store';

// Selector to get entire userLoginInfo object
export const selectUserLoginInfo = (state: RootState) => {
  console.log('[Redux - userSelectors] selectUserLoginInfo called');
  return state.user.userLoginInfo;
};

// Selector to get authentication status
export const selectIsAuthenticated = (state: RootState) => {
  console.log('[Redux - userSelectors] selectIsAuthenticated called');
  return state.user.isAuthenticated;
};

// Selector to get user name
export const selectUserName = (state: RootState) => {
  console.log('[Redux - userSelectors] selectUserName called');
  return state.user.userLoginInfo.userName;
};

// Selector to get user credit information
export const selectUserCredit = (state: RootState) => {
  console.log('[Redux - userSelectors] selectUserCredit called');
  return {
    usedCredit: state.user.userLoginInfo.usedCredit,
    assignedCredit: state.user.userLoginInfo.assignedCredit,
    availableCredit: state.user.userLoginInfo.assignedCredit - state.user.userLoginInfo.usedCredit
  };
};

// Selector to get TAT
export const selectUserTat = (state: RootState) => {
  console.log('[Redux - userSelectors] selectUserTat called');
  return state.user.userLoginInfo.tat;
};

// Selector to get efficiency ID
export const selectEfficiencyId = (state: RootState) => {
  console.log('[Redux - userSelectors] selectEfficiencyId called');
  return state.user.userLoginInfo.efficiencyId;
};

// Selector to get company registration ID
export const selectCompanyRegGenId = (state: RootState) => {
  console.log('[Redux - userSelectors] selectCompanyRegGenId called');
  return state.user.userLoginInfo.companyRegGenId;
};

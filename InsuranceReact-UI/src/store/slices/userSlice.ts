import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface UserLoginInfo {
  userName: string;
  userPassword: string;
  token: string;
  professionalType: string | null;
  roleId: string;
  fullName: string;
  photoDocId: string | null;
  email: string | null;
  usedCredit: number;
  assignedCredit: number;
  companyGenId: string;
  signUUID: string;
  signName: string;
  logouuid: string;
  insurenceGenId: string | null;
  regAbbreviation: string;
  service: string[];
  regCode: string;
  accessLogin: boolean;
}

interface UserState {
  userLoginInfo: UserLoginInfo;
  isAuthenticated: boolean;
}

const initialState: UserState = {
  userLoginInfo: {
    userName: "",
    userPassword: "",
    token: "",
    professionalType: null,
    roleId: "",
    fullName: "",
    photoDocId: null,
    email: null,
    usedCredit: 0,
    assignedCredit: 0,
    companyGenId: "",
    logouuid: "",
    signUUID: "",
    signName: "",
    insurenceGenId: null,
    regAbbreviation: "",
    service: [],
    regCode: "",
    accessLogin: true
  },
  isAuthenticated: false
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserLoginInfo: (state, action: PayloadAction<UserLoginInfo>) => {
      console.log('[Redux - userSlice] setUserLoginInfo called with:', action.payload);
      state.userLoginInfo = action.payload;
      state.isAuthenticated = true;
      console.log('[Redux - userSlice] userLoginInfo updated successfully');
    },
    updateUserCredit: (state, action: PayloadAction<{ usedCredit: number; assignedCredit: number }>) => {
      console.log('[Redux - userSlice] updateUserCredit called with:', action.payload);
      state.userLoginInfo.usedCredit = action.payload.usedCredit;
      state.userLoginInfo.assignedCredit = action.payload.assignedCredit;
      console.log('[Redux - userSlice] Credit updated - Used:', action.payload.usedCredit, 'Assigned:', action.payload.assignedCredit);
    },
    logout: (state) => {
      console.log('[Redux - userSlice] logout called - resetting to initial state');
      state.userLoginInfo = initialState.userLoginInfo;
      state.isAuthenticated = false;
      console.log('[Redux - userSlice] User logged out successfully');
    },
    setAuthenticated: (state, action: PayloadAction<boolean>) => {
      console.log('[Redux - userSlice] setAuthenticated called with:', action.payload);
      state.isAuthenticated = action.payload;
    }
  }
});

export const {
  setUserLoginInfo,
  updateUserCredit,
  logout,
  setAuthenticated
} = userSlice.actions;

export default userSlice.reducer;
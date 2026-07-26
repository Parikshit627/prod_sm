import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import casesReducer from './slices/casesSlice';
import incidentDetailReducer from './slices/incidentDetailSlice';
import miscIntimationReducer from './slices/miscIntimationSlice';
import selectedCaseReducer from './slices/selectedCaseSlice';
import mapSnapshotReducer from './slices/mapSnapshotSlice';
import miscCurrentTabReducer from './slices/miscCurrentTabSlice';
import fileInfoReducer from './slices/fileInfoSlice';
import companyRegistrationReducer from './slices/companyRegistrationSlice';
import actualTimeOfLossReducer from './slices/actualTimeOfLossSlice';
import surveyDatePhotoTakenReducer from './slices/surveyDatePhotoTakenSlice';
import photoTakenSurveyAddressReducer from './slices/photoTakenSurveyAddressSlice';
import uiReducer from "./slices/uiSlice";

console.log('[Redux - store.ts] Configuring Redux store');

export const store = configureStore({
  reducer: {
    user: userReducer,
    cases: casesReducer,
    incidentDetail: incidentDetailReducer,
    miscIntimation: miscIntimationReducer,
    selectedCase: selectedCaseReducer,
    mapSnapshot: mapSnapshotReducer,
    miscCurrentTab: miscCurrentTabReducer,
    fileInfo: fileInfoReducer,
    companyRegistration: companyRegistrationReducer,
    actualTimeOfLoss: actualTimeOfLossReducer,
    surveyDatePhotoTaken: surveyDatePhotoTakenReducer,
    photoTakenSurveyAddress: photoTakenSurveyAddressReducer,
    ui: uiReducer,
    
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types for serialization checks
        ignoredActions: ['user/setUserLoginInfo'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

console.log('[Redux - store.ts] Redux store configured successfully');

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Log initial state for debugging
console.log('[Redux - store.ts] Initial state:', store.getState());
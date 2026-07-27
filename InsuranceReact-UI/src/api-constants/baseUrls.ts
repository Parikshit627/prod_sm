/**
 * API Base URLs Configuration
 * Contains all base URLs for different environments
 */

import { ENVIRONMENT, isProduction } from './environment';

/**
 * Base URL configuration for different environments
 */
interface BaseUrlConfig {
  dmsApi: string;
  apiFileSystem: string;
  api: string;
 

  angularApp: string;
  reactApp: string;
}

/**
 * Development environment base URLs
 */
const DEV_BASE_URLS: BaseUrlConfig = {
  dmsApi: 'https://motosurvey.in:4001',
  apiFileSystem: 'https://motosurvey.in:4001',
  api: 'https://motosurvey.in:4001',
 
   
  // dmsApi: 'http://localhost:4001',
  // apiFileSystem: 'http://localhost:4001',
  // api: 'http://localhost:4001',
   // ✅ LOCAL FRONTEND URLS
  angularApp: 'https://motosurvey.in',
  reactApp: 'https://motosurvey.in',
};
/**
 * Production environment base URLs
 * TODO: Update these URLs with actual production endpoints
 */
const PROD_BASE_URLS: BaseUrlConfig = {
  dmsApi: 'https://surveymaster.in:4001', // TODO: Update with prod URL
  apiFileSystem: 'https://surveymaster.in:4001', // TODO: Update with prod URL
  api: 'https://surveymaster.in:4001', // TODO: Update with prod URL
  
   // ✅ PROD FRONTEND URLS
  angularApp: 'https://surveymaster.in',
  reactApp: 'https://surveymaster.in',
};

/**
 * Get the appropriate base URLs based on current environment
 */
export const getBaseUrls = (): BaseUrlConfig => {
  const urls = isProduction() ? PROD_BASE_URLS : DEV_BASE_URLS;
  
  console.log('[BaseUrls] Getting base URLs for environment:', ENVIRONMENT);
  console.log('[BaseUrls] dmsApi:', urls.dmsApi);
  console.log('[BaseUrls] apiFileSystem:', urls.apiFileSystem);
  console.log('[BaseUrls] api:', urls.api);
  return urls;
};

/**
 * Current base URLs based on environment
 */
export const BASE_URLS = getBaseUrls();
export const ANGULAR_APP_URL = BASE_URLS.angularApp;
export const REACT_APP_URL = BASE_URLS.reactApp;

/**
 * Individual base URL exports for convenience
 */
export const DMS_API_BASE_URL = BASE_URLS.dmsApi;
export const API_FILE_SYSTEM_BASE_URL = BASE_URLS.apiFileSystem;
export const API_BASE_URL = BASE_URLS.api;
console.log('[BaseUrls] Base URLs module loaded');
console.log('[BaseUrls] Current configuration:', BASE_URLS);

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
 * Uses the same hostname the browser is currently on so the UI also works
 * when opened from another machine on the LAN.
 */
const DEV_HOST =
  typeof window !== 'undefined' && window.location.hostname
    ? window.location.hostname
    : 'localhost';
const DEV_ORIGIN = `http://${DEV_HOST}`;

const DEV_BASE_URLS: BaseUrlConfig = {
  dmsApi: `${DEV_ORIGIN}:4001`,
  apiFileSystem: `${DEV_ORIGIN}:4001`,
  api: `${DEV_ORIGIN}:4001`,
  
  // dmsApi: 'https://motosurvey.in:4001',
  // apiFileSystem: 'https://motosurvey.in:4001',
  // api: 'https://motosurvey.in:4001',
 
   
  // dmsApi: 'http://localhost:4001',
  // apiFileSystem: 'http://localhost:4001',
  //api: 'http://localhost:4001',
   // ✅ LOCAL FRONTEND URLS
  angularApp: `${DEV_ORIGIN}:4200`,
  reactApp: `${DEV_ORIGIN}:3000`,
};
/**
 * Surveymaster production base URLs
 */
const PROD_BASE_URLS: BaseUrlConfig = {
  dmsApi: 'https://surveymaster.in:4001',
  apiFileSystem: 'https://surveymaster.in:4001',
  api: 'https://surveymaster.in:4001',
   // ✅ PROD FRONTEND URLS
  angularApp: 'https://surveymaster.in',
  reactApp: 'https://surveymaster.in',
};

/**
 * Motosurvey production base URLs
 */
const MOTOSURVEY_BASE_URLS: BaseUrlConfig = {
  dmsApi: 'https://motosurvey.in:4001',
  apiFileSystem: 'https://motosurvey.in:4001',
  api: 'https://motosurvey.in:4001',
  angularApp: 'https://motosurvey.in',
  reactApp: 'https://motosurvey.in',
};

/**
 * Get the appropriate base URLs based on current host/environment.
 * motosurvey.in and surveymaster.in each have their own HTTPS API/UI host;
 * every other host (localhost/LAN) uses the current hostname with local ports.
 */
export const getBaseUrls = (): BaseUrlConfig => {
  const hostname =
    typeof window !== 'undefined' ? window.location.hostname || '' : '';
  let urls: BaseUrlConfig;
  if (hostname.includes('surveymaster.in')) {
    urls = PROD_BASE_URLS;
  } else if (hostname.includes('motosurvey.in')) {
    urls = MOTOSURVEY_BASE_URLS;
  } else {
    urls = DEV_BASE_URLS;
  }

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

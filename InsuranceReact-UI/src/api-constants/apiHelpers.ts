/**
 * API Helpers
 * Utility functions for building API URLs and making requests
 */

import { BASE_URLS, DMS_API_BASE_URL, API_FILE_SYSTEM_BASE_URL, API_BASE_URL } from './baseUrls';
import { ENVIRONMENT } from './environment';

/**
 * API type to determine which base URL to use
 */
export type ApiType = 'dms' | 'fileSystem' | 'api';

/**
 * Build a complete API URL from a route path
 * 
 * @param route - The API route path (e.g., 'authenticate/authenticateCredential')
 * @param apiType - Which API base URL to use ('dms' | 'fileSystem' | 'api')
 * @returns Complete API URL
 * 
 * @example
 * buildApiUrl('authenticate/authenticateCredential', 'api')
 * // Returns: 'https://motosurvey.in:4001/authenticate/authenticateCredential' (in dev)
 */
export const buildApiUrl = (route: string, apiType: ApiType = 'api'): string => {
  console.log('[ApiHelpers] Building API URL for route:', route);
  console.log('[ApiHelpers] API type:', apiType);
  console.log('[ApiHelpers] Environment:', ENVIRONMENT);

  let baseUrl: string;

  switch (apiType) {
    case 'dms':
      baseUrl = DMS_API_BASE_URL;
      break;
    case 'fileSystem':
      baseUrl = API_FILE_SYSTEM_BASE_URL;
      break;
    case 'api':
    default:
      baseUrl = API_BASE_URL;
      break;
  }

  // Ensure route doesn't start with /
  const cleanRoute = route.startsWith('/') ? route.slice(1) : route;
  
  // Ensure base URL doesn't end with /
  const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;

  const fullUrl = `${cleanBaseUrl}/${cleanRoute}`;
  
  console.log('[ApiHelpers] Base URL:', cleanBaseUrl);
  console.log('[ApiHelpers] Clean route:', cleanRoute);
  console.log('[ApiHelpers] Full URL:', fullUrl);

  return fullUrl;
};

/**
 * Build DMS API URL
 * Convenience function for DMS API endpoints
 */
export const buildDmsApiUrl = (route: string): string => {
  console.log('[ApiHelpers] Building DMS API URL');
  return buildApiUrl(route, 'dms');
};

/**
 * Build File System API URL
 * Convenience function for File System API endpoints
 */
export const buildFileSystemApiUrl = (route: string): string => {
  console.log('[ApiHelpers] Building File System API URL');
  return buildApiUrl(route, 'fileSystem');
};

/**
 * Build Main API URL
 * Convenience function for main API endpoints
 */
export const buildMainApiUrl = (route: string): string => {
  console.log('[ApiHelpers] Building Main API URL');
  return buildApiUrl(route, 'api');
};

/**
 * Get all current base URLs
 */
export const getCurrentBaseUrls = () => {
  console.log('[ApiHelpers] Getting current base URLs');
  return BASE_URLS;
};

console.log('[ApiHelpers] API helpers module loaded');

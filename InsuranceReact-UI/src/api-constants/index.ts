/**
 * API Constants - Central Export
 * Import everything you need from this single file
 */

// Environment detection
export {
  getEnvironment,
  ENVIRONMENT,
  isProduction,
  isDevelopment
} from './environment';

// Base URLs
export {
  getBaseUrls,
  BASE_URLS,
  DMS_API_BASE_URL,
  API_FILE_SYSTEM_BASE_URL,
  API_BASE_URL
} from './baseUrls';

// API Helpers
export {
  buildApiUrl,
  buildDmsApiUrl,
  buildFileSystemApiUrl,
  buildMainApiUrl,
  getCurrentBaseUrls
} from './apiHelpers';

export type { ApiType } from './apiHelpers';

// API Routes
export * from './routes';

console.log('[API-Constants] API constants module loaded and exported');

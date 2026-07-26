/**
 * Environment Detection
 * Determines if the app is running in dev or production mode based on the current URL
 */

/**
 * Detects the current environment based on the site URL
 * @returns 'production' | 'development'
 * 
 * Production: https://surveymaster.in/
 * Development: https://motosurvey.in/ or localhost
 */
// const FORCE_PRODUCTION = true;

// export const getEnvironment = (): 'production' | 'development' => {
//   if (FORCE_PRODUCTION) {
//     console.log('[Environment] FORCE PRODUCTION ENABLED');
//     return 'production';
//   }

//   const hostname = window.location.hostname;

//   if (hostname.includes('surveymaster.in')) {
//     return 'production';
//   }

//   return 'development';
// }
// };
export const getEnvironment = (): 'production' | 'development' => {
  const hostname = window.location.hostname;
  const href = window.location.href;

  console.log('[Environment] Detecting environment...');
  console.log('[Environment] Current hostname:', hostname);
  console.log('[Environment] Current href:', href);

  // Check if running on production domain
  if (hostname === 'surveymaster.in' || href.includes('surveymaster.in')) {
    console.log('[Environment] Running in PRODUCTION mode');
    return 'production';
  }

  // Check if running on development domain or localhost
  if (
    hostname === 'motosurvey.in' || 
    href.includes('motosurvey.in') || 
    hostname === 'localhost' || 
    hostname === '127.0.0.1' ||
    hostname.includes('localhost')
  ) {
    console.log('[Environment] Running in DEVELOPMENT mode');
    return 'development';
  }

  // Default to development for safety
  console.log('[Environment] Unknown hostname, defaulting to DEVELOPMENT mode');
  return 'development';
};

/**
 * Current environment
 */
export const ENVIRONMENT = getEnvironment();

/**
 * Check if running in production
 */
export const isProduction = (): boolean => {
  const isProd = ENVIRONMENT === 'production';
  console.log('[Environment] isProduction:', isProd);
  return isProd;
};

/**
 * Check if running in development
 */
export const isDevelopment = (): boolean => {
  const isDev = ENVIRONMENT === 'development';
  console.log('[Environment] isDevelopment:', isDev);
  return isDev;
};

console.log('[Environment] Environment module loaded - Current environment:', ENVIRONMENT);

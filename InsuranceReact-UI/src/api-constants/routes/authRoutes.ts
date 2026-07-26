/**
 * Authentication API Routes
 * Contains all authentication-related API endpoint paths
 */

/**
 * Authentication routes
 * These are the path portions that get appended to the base URL
 * 
 * Example: 
 * Full URL: https://motosurvey.in:4001/authenticate/authenticateCredential
 * Route: authenticate/authenticateCredential
 */
export const AUTH_ROUTES = {
  /**
   * Authenticate user credentials
   * Example: POST /authenticate/authenticateCredential
   */
  AUTHENTICATE_CREDENTIAL: 'authenticate/authenticateCredential',
  
  /**
   * Logout user
   * Example: POST /authenticate/logout
   */
  LOGOUT: 'authenticate/logout',
  
  /**
   * Refresh authentication token
   * Example: POST /authenticate/refresh
   */
  REFRESH_TOKEN: 'authenticate/refresh',
  
  /**
   * Verify authentication token
   * Example: POST /authenticate/verify
   */
  VERIFY_TOKEN: 'authenticate/verify',
} as const;

console.log('[AuthRoutes] Authentication routes loaded:', AUTH_ROUTES);

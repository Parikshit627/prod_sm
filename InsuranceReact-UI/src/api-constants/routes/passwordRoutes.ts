/**
 * Password Reset API Routes
 * Contains password reset and forgot password API endpoint paths
 */

/**
 * Password routes
 * These are the path portions that get appended to the base URL
 * 
 * Example: 
 * Full URL: https://motosurvey.in:4001/resetPassword/forgotPass
 * Route: resetPassword/forgotPass
 */
export const passwordRoutes = {
  /**
   * Reset Password - Used for both user verification and password update
   * Example: POST /resetPassword/forgotPass
   */
  Reset_Password: 'resetPassword/forgotPass',
} as const;

console.log('[passwordRoutes] Password routes loaded:', passwordRoutes);
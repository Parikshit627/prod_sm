/**
 * User Settings API Routes
 * Contains all user settings and profile update-related API endpoint paths
 */

/**
 * User Settings routes
 * These are the path portions that get appended to the base URL
 * 
 * Example: 
 * Full URL: https://motosurvey.in:4001/registration/findRegistrationDetails?userName=
 * Route: registration/findRegistrationDetails
 */
export const USER_SETTINGS_ROUTES = {
  /**
   * Get Registration Details
   * Fetches registration details for a user or company
   * Example: GET /registration/findRegistrationDetails?userName=&companyRegGenId=
   */
  Get_Registration_Details: 'registration/findRegistrationDetails',
  
  /**
   * Update Registration Details
   * Updates registration details for a user or company
   * Example: POST /registration/upadateRegistrationDetails
   */
  Upadate_Registration_Details: 'registration/upadateRegistrationDetails',

  /**
   * Get Vehicle Details (Commercial & Private)
   * Fetches vehicle details based on vehicle type
   * Example: GET /master/getAllVehicleValues?vehicleType=
   */
  Get_Vehicle_Details: 'master/getAllVehicleValues',

  /**
   * Save Vehicle Master
   * Saves/adds new vehicle master data
   * Example: POST /saveDefineDataIntimation/addCarsMaster
   */
  Save_Vehicle_Master: 'saveDefineDataIntimation/addCarsMaster',
} as const;

console.log('[UserSettingsRoutes] User Settings routes loaded:', USER_SETTINGS_ROUTES);
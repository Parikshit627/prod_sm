/**
 * Registration API Routes
 * Contains all user registration and authentication-related API endpoint paths
 */

/**
 * Registration routes
 * These are the path portions that get appended to the base URL
 * 
 * Example: 
 * Full URL: https://motosurvey.in:4001/authenticate/authenticateCredential
 * Route: authenticate/authenticateCredential
 */
export const REGISTRATION_ROUTES = {
  /**
   * Login user - Authenticate user credentials
   * Example: POST /authenticate/authenticateCredential
   */
  Login_User: 'authenticate/authenticateCredential',
  
  /**
   * Check email duplicacy
   * Example: GET /registration/findDuplicateByEmail?emailId=
   */
  Email_duplicacy_Check: 'registration/findDuplicateByEmail',
  
  /**
   * Check abbreviation duplicacy
   * Example: GET /registration/checkDuplicateAbbrevation?abbrevation=
   */
  Abbrevation_duplicacy_Check: 'registration/checkDuplicateAbbrevation',
  
  /**
   * Check phone duplicacy
   * Example: GET /registration/findDuplicateByPhone?phoneNo=
   */
  Phone_duplicacy_Check: 'registration/findDuplicateByPhone',
  
  /**
   * Get all services
   * Example: GET /registration/getAllService
   */
  Get_All_Services: 'registration/getAllService',
  
  /**
   * Company registration form save
   * Example: POST /registration/saveCompanyRegistration
   */
  Company_Regestration_Form_Save: 'registration/saveCompanyRegistration',
  
  /**
   * Save another registration (Add user/surveyor)
   * Example: POST /registration/saveAnotherRegistration
   */
  Regestration_Save: 'registration/saveAnotherRegistration',
  
  /**
   * Save file system data (logo upload) - File System API
   * Example: POST /restore/uploadFileByRegAbbreviation
   */
  Save_File_Syste_Data_RegAbbreviation: 'restore/uploadFileByRegAbbreviation',
} as const;

console.log('[RegistrationRoutes] Registration routes loaded:', REGISTRATION_ROUTES);
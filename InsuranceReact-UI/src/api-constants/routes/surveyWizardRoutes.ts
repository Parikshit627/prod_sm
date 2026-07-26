/**
 * Survey Wizard API Routes
 * Contains all survey wizard API endpoint paths
 */

export const SURVEY_WIZARD_ROUTES = {
  /**
   * Get Survey Wizard Details
   * Route: surveyWizad/getSurveyWizadDetails
   * Method: GET
   * Params: companyGenId, insurenceGenId, workedByUserId
   */
  View_Survey_Wizard_save_Details: 'surveyWizad/getSurveyWizadDetails',
  
  /**
   * Save Survey Wizard Details
   * Route: surveyWizad/saveSurveyWizadDetails
   * Method: POST
   * Payload: Complete survey wizard data
   */
  Survey_Wizard_save_Details: 'surveyWizad/saveSurveyWizadDetails',

  /**
   * Alfresco DMS Insert Document
   * Route: apache/insertDocInDMS
   * Method: POST
   * API Type: DMS
   * Payload: FormData with 'file' field containing PDF blob
   * Response: { docUUID: string }
   * Purpose: Upload generated RI Report PDF to Document Management System
   */
  Alfresco_DMS_Insert: 'apache/insertDocInDMS',
} as const;

console.log('[SurveyWizardRoutes] Survey wizard routes loaded:', SURVEY_WIZARD_ROUTES);
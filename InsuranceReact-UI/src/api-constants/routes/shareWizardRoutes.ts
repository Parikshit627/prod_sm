/**
 * Share Wizard API Routes
 * Contains all Share Wizard email and history-related API endpoint paths
 */

/**
 * Share Wizard routes
 * These are the path portions that get appended to the base URL
 * 
 * Example: 
 * Full URL: https://motosurvey.in:4001/email/sendIntimationEmail
 * Route: email/sendIntimationEmail
 */
export const SHARE_WIZARD_ROUTES = {
  /**
   * Get Intimation Submit Template
   * Fetches and sends intimation email template
   * Example: POST /email/sendIntimationEmail
   * Payload: { to, cc, subject, date, content, insurenceGenId, referenceNo, companyGenId, templateName, docUUIDList }
   */
  Get_Intimation_Submit_template: 'email/sendIntimationEmail',
  
  /**
   * Get Document Template
   * Fetches and sends document requirement email template
   * Example: POST /email/sendDocRequirementEmail
   * Payload: { to, cc, subject, date, content, insurenceGenId, referenceNo, companyGenId, templateName, docUUIDList }
   */
  Get_Docunment_template: 'email/sendDocRequirementEmail',

  /**
   * Get Final Submit Template
   * Fetches and sends final submission survey wizard email template
   * Example: POST /email/sendFinalSubSurveyWizardEmail
   * Payload: { to, cc, subject, date, content, insurenceGenId, referenceNo, companyGenId, templateName, docUUIDList }
   */
  Get_Final_Submit_template: 'email/sendFinalSubSurveyWizardEmail',

  /**
   * Get Assessment Submit Template
   * Fetches and sends assessment email template
   * Example: POST /email/sendAssessmentEmail
   * Payload: { to, cc, subject, date, content, insurenceGenId, referenceNo, companyGenId, templateName, docUUIDList }
   */
  Get_Assessment_Submit_template: 'email/sendAssessmentEmail',

  /**
   * Get Email History
   * Fetches email history by reference number
   * Example: GET /email/getEmailHistoryByReferenceNo?referenceNo=SM0012/ATLS/2025-26/42
   */
  Get_Email_History: 'email/getEmailHistoryByReferenceNo',

  /**
   * Send Direct Email
   * Sends an email with the provided details and optional attachments
   * Example: POST /email/sendDirectEmail
   * Payload: { templateName, to, cc, subject, body, insurenceGenId, referenceNo, companyGenId, attachment, docUUIDList }
   */
  send_Dirtect_Email: 'email/sendDirectEmail',
} as const;

console.log('[ShareWizardRoutes] Share Wizard routes loaded:', SHARE_WIZARD_ROUTES);
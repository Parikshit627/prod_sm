/**
 * Account API Routes
 * All API endpoints related to account dashboard and invoice management
 */

export const accountRoutes = {
  /**
   * Get Account Dashboard Details
   * GET: Fetches account dashboard details (invoices) for a specific company generation ID
   */
  ACCOUNT_DASHBOARD_DETAILS: '/invoice/getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter',
  
  /**
   * Get Company Registration by Company Reg Gen ID
   * GET: Fetches company registration details by company registration generation ID
   */
  GET_COMPANY_REGISTRATION: '/registration/getCompanyRegistrationByCompanyRegGenId',
  
  /**
   * Get Company Logo by Registration Abbreviation and UUID
   * GET: Fetches company logo image in base64 format
   */
  GET_COMPANY_LOGO: '/restore/getFileByRegAbbreviationAndUid',
} as const;
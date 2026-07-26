/**
 * Bill Invoice API Routes
 * All API endpoints related to bill and invoice management
 */

export const billInvoiceRoutes = {
  /**
   * Search Report by Reference/Subject Matter
   * GET: Fetches basic report details based on reference number or subject matter
   */
  SEARCH_REPORT_BY_REFERENCE: '/userSurveyor/getBasicDetails',

  /**
   * Account Dashboard Details (View Invoice)
   * GET: Fetches existing invoice/bill details if previously saved
   */
  ACCOUNT_DASHBOARD_DETAILS: '/invoice/getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter',

  /**
   * Save Bill Format (Save Invoice)
   * POST: Saves the generated bill/invoice data to the backend
   */
  SAVE_INVOICE: '/invoice/save/Invoice',

  /**
   * Delete Bill Item
   * GET: Deletes a specific item row from a saved bill/invoice
   */
  DELETE_ITEM_BY_REFERENCE: '/invoice/deleteItemByRefrenceIdAndCompanyGenIdAndSNo',
} as const;

/**
 * Miscellaneous Billing API Routes
 * Contains all billing and invoice API endpoint paths
 */

export const miscBillingRoutes = {
  /**
   * Save Invoice
   * Route: invoice/save/Invoice
   * Method: POST
   * Body: Complete invoice data including consigner, receiver, consignee, items, totals
   * Purpose: Saves or updates an invoice to the database
   */
  Save_Invoice: 'invoice/save/Invoice',

  /**
   * Get All Invoices by Company GenId and Invoice Type
   * Route: invoice/getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter
   * Method: GET
   * Query Params: companyGenId, invoiceType
   * Purpose: Fetches all invoices for a company filtered by invoice type (e.g., 'cattle')
   */
  Get_All_Invoices_By_Company: 'invoice/getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter',

  /**
   * Get Invoice By Reference Number or Subject Matter
   * Route: invoice/getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter
   * Method: GET
   * Query Params: companyGenId, referenceNumber, subjectMatter
   * Purpose: Fetches invoices for a company filtered by reference number or subject matter
   * Example: ?referenceNumber=SM0012/ATLS/2025-26/92&companyGenId=admin@allied.co.in
   */
  Get_Invoice_By_Reference: 'invoice/getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter',


  Search_Invoice: 'invoice/searchInvoice',
} as const;

console.log('[MiscBillingRoutes] Misc billing routes loaded:', miscBillingRoutes);
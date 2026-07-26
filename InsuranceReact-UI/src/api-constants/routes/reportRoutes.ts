/**
 * Report API Routes
 * Contains all report generation API endpoint paths
 */

export const REPORT_ROUTES = {
  /**
   * Get Final Document Submission (Get document metadata for previewing)
   * Route: defineDataIntimation/getFinalDocumentSubmission
   * Method: GET
   * Query Params: companyGenId, insurenceGenId, docName
   * Response: { data: { docUuid: string, docName: string, docType: string } }
   */
  Get_Documents: 'defineDataIntimation/getFinalDocumentSubmission',

  /**
   * Generate Spot or Final Report (Non-Commercial)
   * Route: report/generatesSpotOrFinalReport
   * Method: POST
   * Query Params: insurenceGenId, companyGenId
   * Response: { data: { docUuid: string } }
   */
  Generate_Spot_Final_Report: 'report/generatesSpotOrFinalReport',
  
  /**
   * Generate Commercial Final Report
   * Route: report/generateComFinalReport
   * Method: POST
   * Query Params: insurenceGenId, companyGenId
   * Response: { data: { docUuid: string } }
   */
  Generate_Commercial_Report: 'report/generateComFinalReport',
  
  /**
   * Generate Re-Inspection (RI) Report
   * Route: report/generateRiReport
   * Method: POST
   * Query Params: insurenceGenId, companyGenId
   * Response: { data: { docUuid: string } }
   */
  Generate_RI_Report: 'report/generateRiReport',
  
  /**
   * Generate Scrutiny Sheet Report
   * Route: report/generateScrutinySheetReport
   * Method: POST
   * Query Params: insurenceGenId, companyGenId
   * Response: { data: { docUuid: string } }
   */
  Generate_Scrutiny_Sheet_Report: 'report/generateScrutinySheetReport',
  
  /**
   * Generate Bill Report
   * Route: report/generateBillReport
   * Method: POST
   * Query Params: insurenceGenId, reference_number, companyGenId
   * Response: { data: { docUuid: string } }
   */
  Generate_Bill_Report: 'report/generateBillReport',
  
  /**
   * Generate Detailed Assessment Report (Non-Commercial)
   * Route: report/generateDetailedAssessmentReport
   * Method: POST
   * Query Params: insurenceGenId, companyGenId
   * Response: { data: { docUuid: string } }
   */
  Generate_Detailed_Assessment_Report: 'report/generateDetailedAssessmentReport',
  
  /**
   * Generate Commercial Detailed Assessment Report (Annexure)
   * Route: report/generateComDetailedAssesReport
   * Method: POST
   * Query Params: insurenceGenId, companyGenId
   * Response: { data: { docUuid: string } }
   */
  Generate_Annexure_Commercial: 'report/generateComDetailedAssesReport',
  
  /**
   * Get File by Reference Number and UUID (File retrieval from DMS)
   * Route: restore/getFileByReferenceNoAndUid
   * Method: GET
   * Query Params: uuid, referenceNo, uploadType (default: "report")
   * Response: File blob/stream
   */
  Get_File_By_Reference_And_Uuid: 'restore/getFileByReferenceNoAndUid',
  
  /**
   * Get Document from DMS (Profile Picture / Logo)
   * Route: apache/getDocFromDMS
   * Method: POST
   * Request Body: { uuid: string }
   * Response: { base64Data: string }
   */
  Alfresco_DMS_Get: 'apache/getDocFromDMS',
} as const;

console.log('[ReportRoutes] Report routes loaded:', REPORT_ROUTES);
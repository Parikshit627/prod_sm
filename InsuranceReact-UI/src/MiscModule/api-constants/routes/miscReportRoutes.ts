/**
 * Miscellaneous Report API Routes
 * Contains all miscellaneous report API endpoint paths
 */

export const miscReportRoutes = {
  /**
   * Generate Misc Report
   * Route: misc/generateReport
   * Method: POST
   * Body: Report generation parameters
   * Purpose: Generates a PDF report for a miscellaneous case
   */
  Generate_Misc_Report: 'misc/generateReport',

  /**
   * Get Report Data
   * Route: misc/getReportData
   * Method: GET
   * Params: referenceNo, insuranceClaimId
   * Purpose: Fetches all data needed for report generation
   */
  Get_Report_Data: 'misc/getReportData',

  /**
   * Download Report
   * Route: misc/downloadReport
   * Method: GET
   * Params: referenceNo, reportId
   * Purpose: Downloads a generated report file
   */
  Download_Report: 'misc/downloadReport',

  /**
   * Get Report List
   * Route: misc/getReportList
   * Method: GET
   * Params: referenceNo, insuranceClaimId
   * Purpose: Fetches list of all generated reports for a case
   */
  Get_Report_List: 'misc/getReportList',

  /**
   * Upload File
   * Route: restore/uploadFile
   * Method: POST
   * Body: FormData with file, referenceNo, uploadType
   * Purpose: Uploads a file (PDF, image, document) to the server
   */
  Upload_File: 'restore/uploadFile',

  /**
   * Final Document Submission
   * Route: surveyWizad/finalDocumentSubmission
   * Method: POST
   * Body: Document submission data with vehicle details and document list
   * Purpose: Submit final documents for a survey case
   */
  Final_Document_Submission: 'surveyWizad/finalDocumentSubmission',

  /**
   * Fetch Files From File System
   * Route: restore/fetchFileFromFileSystem
   * Method: GET
   * Params: referenceNo, type (images/documents), page, size
   * Purpose: Fetches images or documents from file system with base64 data
   */
  Fetch_Files_From_FileSystem: 'restore/fetchFileFromFileSystem',

  /**
   * Find Registration Details
   * Route: registration/findRegistrationDetails
   * Method: GET
   * Params: userName, companyRegGenId
   * Purpose: Fetches user and company registration details for billing invoice
   */
  Find_Registration_Details: 'registration/findRegistrationDetails',

  /**
   * Save Cattle Report
   * Route: cattle/saveCattleReport
   * Method: POST
   * Body: FormData with file (binary), cattleIntimationGenId, docName
   * Purpose: Saves a cattle report with PDF file and metadata
   */
  Save_Cattle_Report: 'cattle/saveCattleReport',

  Delete_All_Cattle_Reports: 'cattle/deleteAllReports',
  Delete_Cattle_Report: 'cattle/deleteReport',

  /**
   * Get File By Reference No And Uid
   * Route: restore/getFileByReferenceNoAndUid
   * Method: GET
   * Params: uuid, referenceNo, uploadType (defaults to "report")
   * Purpose: Fetches a file by reference number and UID, returns base64 data
   */
  Get_File_By_Reference_No_And_Uid: 'restore/getFileByReferenceNoAndUid',

  /**
   * Get File By Reg Abbreviation And Uid
   * Route: restore/getFileByRegAbbreviationAndUid
   * Method: GET
   * Params: uuid, regAbbreviation, uploadType (e.g., "sign")
   * Purpose: Fetches a file by registration abbreviation and UID, returns base64 data
   */
  Get_File_By_Reg_Abbreviation_And_Uid: 'restore/getFileByRegAbbreviationAndUid',
} as const;

console.log('[MiscReportRoutes] Misc report routes loaded:', miscReportRoutes);
/**
 * Miscellaneous Dynamic Inspection Report API Routes
 * Contains all endpoints related to the Marine Analysis & Inspection workflow module
 */
export const miscInspectionRoutes = {
  /**
   * Get Marine Inspection Sheet Details
   * Route: inspection/getInspectionSheet
   * Method: GET
   * Params: cattleIntimationGenId, cardType
   * Purpose: Fetches the 9 dynamic cards and fields layout snapshot for a specific case
   */
  Get_Inspection_Sheet: 'inspection/getInspectionSheet',

  /**
   * Save Marine Inspection Sheet Details
   * Route: inspection/saveInspectionSheet
   * Method: POST
   * Body: Full layout configuration models with batch metadata
   * Purpose: Handles atomic updates and overrides to the inspection grid entries
   */
   Save_Inspection_Sheet: 'inspection/saveInspectionSheet',
    /**
   * Get Marine Inspection Details
   * Route: inspection/getInspectionDetails
   * Method: GET
   * Params: InspectionGenId, referenceNo
   * Purpose: Fetches detailed information for a specific inspection record
   */
   Get_Inspection_Details: 'inspection/getInspectionDetails',
  /**
   * Fetch Photos from File System
   * Route: restore/fetchFileFromFileSystem
   * Method: POST
   * Params: referenceNo
   * Purpose: Retrieves photo files associated with a specific inspection record
   */
   Fetch_Photos: "restore/fetchFileFromFileSystem",
  /**
   * Upload Photo to File System
   * Route: restore/uploadFile
   * Method: POST
   * Params: referenceNo, photoData
   * Purpose: Uploads photo files associated with a specific inspection record
   */
   Upload_Photo: "restore/uploadFile",
  /**
   * Upload Document to File System
   * Route: restore/uploadFile
   * Method: POST
   * Params: referenceNo, documentData
   * Purpose: Uploads document files associated with a specific inspection record
   */
   Upload_Document: "restore/uploadFile",
  /**
   * Final Document Submission
   * Route: surveyWizad/finalDocumentSubmission
   * Method: POST
   * Params: referenceNo, documentData
   * Purpose: Submits the final set of documents for a specific inspection record
   */
   Final_Document_Submission: "surveyWizad/finalDocumentSubmission",

   Get_Express_Inspection_Sheet: "/inspection/getExpressInspectionSheet",
   Save_Express_Inspection_Sheet: "/inspection/saveExpressInspectionSheet",



} as const;

console.log('[MiscInspectionRoutes] Marine Inspection routes initialized completely:', miscInspectionRoutes);
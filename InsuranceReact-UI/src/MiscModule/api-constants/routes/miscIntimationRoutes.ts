/**
 * Miscellaneous Intimation API Routes
 * Contains all miscellaneous intimation API endpoint paths
 */

export const miscIntimationRoutes = {
  /**
   * Get Intimation Data
   * Route: misc/getIntimationData
   * Method: GET
   * Params: referenceNo, insuranceClaimId
   * Purpose: Fetches intimation details for a miscellaneous case
   */
  Get_Intimation_Data: 'misc/getIntimationData',

  /**
   * Save Intimation Data
   * Route: misc/saveIntimationData
   * Method: POST
   * Body: Intimation form data
   * Purpose: Saves or updates intimation information for a miscellaneous case
   */
  Save_Intimation_Data: 'misc/saveIntimationData',

  /**
   * Update Intimation Status
   * Route: misc/updateIntimationStatus
   * Method: PUT
   * Body: Status update data
   * Purpose: Updates the status of the intimation tab
   */
  Update_Intimation_Status: 'misc/updateIntimationStatus',

  /**
   * Get Branch Master Details
   * Route: defineDataIntimation/getBranchMasterDetails
   * Method: GET
   * Params: companyGenId, branchName (optional)
   * Purpose: Fetches branch master details for a company
   */
  Get_Branch_Master_Details: 'defineDataIntimation/getBranchMasterDetails',

  /**
   * Get User By Branch
   * Route: registration/getUserByBranch
   * Method: GET
   * Params: branchId, companyGenId, professionalType
   * Purpose: Fetches users (Surveyors or Back-office) for a specific branch
   */
  Get_User_By_Branch: 'registration/getUserByBranch',

  /**
   * Get Insurer All Details
   * Route: defineDataIntimation/getInsurerAllDetails
   * Method: GET
   * Params: abbreviation (optional)
   * Purpose: Fetches all insurer details with their abbreviations
   */
  Get_Insurer_All_Details: 'defineDataIntimation/getInsurerAllDetails',

  /**
   * Get All UnderWriting Office
   * Route: defineDataIntimation/getAllUnderWritingOffice
   * Method: GET
   * Params: officeCode
   * Purpose: Fetches all underwriting office details for an insurer
   */
  Get_All_UnderWriting_Office: 'defineDataIntimation/getAllUnderWritingOffice',

  /**
   * Get All Claim Processing Office
   * Route: defineDataIntimation/getAllClaimProcessingOffice
   * Method: GET
   * Params: officeCode
   * Purpose: Fetches all claim processing office details for an insurer
   */
  Get_All_Claim_Processing_Office: 'defineDataIntimation/getAllClaimProcessingOffice',

  /**
   * Get Cattle Intimation Details
   * Route: cattle/getCattelIntimationDetails
   * Method: GET
   * Params: cattleIntimationGenId
   * Purpose: Fetches complete cattle intimation details by ID
   */
  Get_Cattle_Intimation_Details: 'cattle/getCattelIntimationDetails',

  /**
   * Save Cattle Intimation Details
   * Route: cattle/saveCattelIntimationDetails
   * Method: POST
   * Body: Complete cattle intimation form data with metadata
   * Purpose: Saves or updates cattle intimation details
   */
  Save_Cattle_Intimation_Details: 'cattle/saveCattelIntimationDetails',
} as const;

console.log('[MiscIntimationRoutes] Misc intimation routes loaded:', miscIntimationRoutes);
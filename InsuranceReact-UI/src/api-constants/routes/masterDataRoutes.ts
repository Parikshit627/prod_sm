/**
 * Master Data API Routes
 * Contains all master data management-related API endpoint paths
 */

/**
 * Master Data routes
 * These are the path portions that get appended to the base URL
 */
export const MASTER_DATA_ROUTES = {
  /**
   * Update Insurer Data
   * Updates existing insurer details
   * Example: POST /saveDefineDataIntimation/updateInsurerData
   */
  Update_Insurer_Data: 'saveDefineDataIntimation/updateInsurerData',

  /**
   * Update Workshop
   * Updates existing workshop details
   * Example: POST /saveDefineDataIntimation/updateWorkshop
   */
  Update_Workshop: 'saveDefineDataIntimation/updateWorkshop',

  /**
   * Update Claim Processing Office
   * Updates claim processing office details
   * Example: POST /saveDefineDataIntimation/updateClaimProcessing
   */
  Update_Claim_Processing: 'saveDefineDataIntimation/updateClaimProcessing',

  /**
   * Update Underwriting Office
   * Updates underwriting office details
   * Example: POST /saveDefineDataIntimation/updateUnderWrittingOffice
   */
  Update_Underwritting_Office: 'saveDefineDataIntimation/updateUnderWrittingOffice',

  /**
   * Update Branch Details
   * Updates branch details
   * Example: POST /saveDefineDataIntimation/updateBranchMasterDetails
   */
  Update_Branch_Details: 'saveDefineDataIntimation/updateBranchMasterDetails',

  /**
   * Save Master Data
   * Saves new master data (Insurer, Workshop, etc.)
   * Example: POST /saveDefineDataIntimation/saveDefineDataDetails
   */
  Save_Master_Data: 'saveDefineDataIntimation/saveDefineDataDetails',

  /**
   * Save Branch Details
   * Saves new branch details
   * Example: POST /saveDefineDataIntimation/saveBranchMasterDetails
   */
  Save_Branch_Details: 'saveDefineDataIntimation/saveBranchMasterDetails',

  /**
   * Check Duplicate Insurer Details
   * Checks for duplicate insurer details
   * Example: GET /defineDataIntimation/checkDuplicateInsureDetails?abbreviation=&insurer=
   */
  Check_Duplicate_Insure_Details: 'defineDataIntimation/checkDuplicateInsureDetails',

  /**
   * Check Duplicate Claim Processing Office
   * Checks for duplicate claim processing office details
   * Example: GET /defineDataIntimation/checkDuplicateClaimProcessingOffice?claimProcessingOfficeCode=&claimProcessingOfficeName=
   */
  Check_Duplicate_Claim_Processing_Office: 'defineDataIntimation/checkDuplicateClaimProcessingOffice',

  /**
   * Check Duplicate Underwriting Office
   * Checks for duplicate underwriting office details
   * Example: GET /defineDataIntimation/checkDuplicateUnderwritingOffice?underwritingOfficeCode=&underwritingOfficeName=
   */
  Check_Duplicate_Underwriting_Office: 'defineDataIntimation/checkDuplicateUnderwritingOffice',
} as const;

console.log('[MasterDataRoutes] Master Data routes loaded:', MASTER_DATA_ROUTES);

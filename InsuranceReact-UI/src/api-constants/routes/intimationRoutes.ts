/**
 * Intimation/Basic Details API Routes
 * Contains all intimation and basic case creation API endpoint paths
 */

export const INTIMATION_ROUTES = {
  /**
   * Check duplicate DOL and Vehicle Number
   * Route: defineDataIntimation/checkDuplicateDOLAndVehicleNo
   */
  Duplicate_Check_DOL_VehicleNo: 'defineDataIntimation/checkDuplicateDOLAndVehicleNo',
  
  /**
   * Get insurer details by abbreviation
   * Route: defineDataIntimation/getInsurerAllDetails
   */
  Basic_Abbreviation: 'defineDataIntimation/getInsurerAllDetails',
  
  /**
   * Get all claim processing offices
   * Route: defineDataIntimation/getAllClaimProcessingOffice
   */
  Basic_Office_Code: 'defineDataIntimation/getAllClaimProcessingOffice',
  
  /**
   * Get all underwriting offices
   * Route: defineDataIntimation/getAllUnderWritingOffice
   */
  Basic_Underwritting_Office_Code: 'defineDataIntimation/getAllUnderWritingOffice',
  
  /**
   * Get all workshop details
   * Route: defineDataIntimation/getAllWorkshopDetails
   */
  Workshop_Details: 'defineDataIntimation/getAllWorkshopDetails',
  
  /**
   * Save basic details
   * Route: userSurveyor/saveBasicDetails
   */
  Basic_save_Details: 'userSurveyor/saveBasicDetails',
  
  /**
   * Get user list by branch
   * Route: registration/getUserByBranch
   */
  Get_Add_User_List: 'registration/getUserByBranch',
  
  /**
   * Check duplicate claim number
   * Route: userSurveyor/checkDuplicateBasicDetailsByClaimNo
   */
  checkDuplicateBasicDetails: 'userSurveyor/checkDuplicateBasicDetailsByClaimNo',
  
  /**
   * Get basic details of a claim
   * Route: userSurveyor/getBasicDetails
   */
  Get_Basic_Details: 'userSurveyor/getBasicDetails',
  
  /**
   * Update basic details of a claim
   * Route: userSurveyor/updateBasicDetails
   */
  Update_Basic_Details: 'userSurveyor/updateBasicDetails',
  
  /**
   * Get branch master details
   * Route: defineDataIntimation/getBranchMasterDetails
   */
  Get_Branch_Details: 'defineDataIntimation/getBranchMasterDetails',
} as const;

console.log('[IntimationRoutes] Intimation routes loaded:', INTIMATION_ROUTES);
/**
 * Miscellaneous Preliminary Stage API Routes
 * Contains all miscellaneous preliminary stage API endpoint paths (About Policy, About Loss, About Claim, etc.)
 */

export const miscPreliminaryRoutes = {
  /**
   * Save Cattle About Policy Details
   * Route: cattle/savePolicyDetails
   * Method: POST
   * Body: Complete cattle policy details with metadata
   * Purpose: Saves or updates cattle policy details including header section, insurance policy particulars, subject matter details, coverage and clauses, and location of property
   */
  Save_Cattle_About_Policy: 'cattle/savePolicyDetails',

  /**
   * Get Cattle About Policy Details
   * Route: cattle/getAboutPolicyDetails
   * Method: GET
   * Params: cattleIntimationGenId
   * Purpose: Fetches complete cattle policy details by cattle intimation ID
   */
  Get_Cattle_About_Policy: 'cattle/getAboutPolicyDetails',

  Save_Marine_About_Policy: 'marine/savePolicyDetails',
  Get_Marine_About_Policy: 'marine/getAboutPolicyDetails',
} as const;

console.log('[MiscPreliminaryRoutes] Misc preliminary routes loaded:', miscPreliminaryRoutes);

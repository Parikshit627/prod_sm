/**
 * Miscellaneous Annexure API Routes
 * Contains all miscellaneous annexure API endpoint paths
 */

export const miscAnnexureRoutes = {
  /**
   * Save Cattle Annexure Checklist
   * Route: cattle/saveCattleAnnexureChecklist
   * Method: POST
   * Body: Annexure checklist data including insured details, checklist items, and metadata
   * Purpose: Saves annexure checklist for cattle insurance survey
   */
  Save_Cattle_Annexure_Checklist: 'cattle/saveCattleAnnexureChecklist',

  /**
   * Get Cattle Annexure Checklist
   * Route: cattle/getCattleAnnexureChecklist
   * Method: GET
   * Params: cattleIntimationGenId
   * Purpose: Fetches existing annexure checklist data for cattle insurance survey
   */
  Get_Cattle_Annexure_Checklist: 'cattle/getCattleAnnexureChecklist',
} as const;

console.log('[MiscAnnexureRoutes] Misc annexure routes loaded:', miscAnnexureRoutes);
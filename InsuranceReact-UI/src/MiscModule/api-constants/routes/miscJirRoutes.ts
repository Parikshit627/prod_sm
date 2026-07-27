/**
 * Miscellaneous Joint Inspection Report (JIR) API Routes
 * Contains all endpoints related to the Marine JIR workflow module
 */
export const miscJirRoutes = {
  /**
   * Get Marine JIR Details
   * Route: marine/getJirDetails
   * Method: GET
   * Params: cattleIntimationGenId
   * Purpose: Fetches full JIR data and grid items for a specific case
   */
  Get_Marine_Jir_Details: 'marine/getJirDetails',

  /**
   * Save Marine JIR Details
   * Route: marine/saveJirDetails
   * Method: POST
   * Body: JIR full payload data models with metadata
   * Purpose: Handles the insert/update (upsert) tracking of master records and item grids
   */
  Save_Marine_Jir_Details: 'marine/saveJirDetails',
} as const;

console.log('[MiscJirRoutes] Marine JIR routes initialized completely:', miscJirRoutes);
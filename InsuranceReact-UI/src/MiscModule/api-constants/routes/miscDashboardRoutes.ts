/**
 * Miscellaneous Dashboard API Routes
 * Contains all miscellaneous dashboard API endpoint paths
 */

export const miscDashboardRoutes = {
  /**
   * Misc Dashboard
   * Route: misc/getMiscDashboard
   * Method: GET
   * Params: userSurveyorLoginId, roleId, companyRegGenId, dashboardRange, dashboardType, branchId
   * Purpose: Fetches the detailed list of miscellaneous survey cases for the dashboard table
   */
  Misc_Dashboard: 'misc/getMiscDashboard',

  /**
   * Get Misc Case Details
   * Route: misc/getMiscCaseDetails
   * Method: GET
   * Params: referenceNo, insuranceClaimId
   * Purpose: Fetches detailed information for a specific miscellaneous case
   */
  Get_Misc_Case_Details: 'misc/getMiscCaseDetails',

  /**
   * Get Cattle Dashboard Data
   * Route: cattle/geCatteltDashboardData
   * Method: GET
   * Params: userSurveyorLoginId, companyRegGenId, roleId, page, size
   * Purpose: Fetches paginated list of cattle intimation cases for the dashboard
   */
  Get_Cattle_Dashboard_Data: 'cattle/geCatteltDashboardData',
} as const;

console.log('[MiscDashboardRoutes] Misc dashboard routes loaded:', miscDashboardRoutes);
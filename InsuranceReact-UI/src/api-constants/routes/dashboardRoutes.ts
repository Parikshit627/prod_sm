/**
 * Dashboard API Routes
 * Contains all dashboard-related API endpoint paths
 */

/**
 * Dashboard routes
 */
export const DASHBOARD_ROUTES = {
  /**
   * Get all dashboard data by search
   * Route: userSurveyor/getAllDashboardDataBySearch
   */
  getAllDashboardDataBySearch: 'userSurveyor/getAllDashboardDataBySearch',
  
  /**
   * Get user surveyor dashboard
   * Route: userSurveyor/getUserSurveyorDashboard
   */
  Dashboard_Details: 'userSurveyor/getUserSurveyorDashboard',
  
  /**
   * Get dashboard request status counts
   * Route: calc/dashboardRequestStatus
   */
  Dasboard_Count_Data: 'calc/dashboardRequestStatus',
  
  /**
   * Get branch master details
   * Route: defineDataIntimation/getBranchMasterDetails
   */
  Get_Branch_Details: 'defineDataIntimation/getBranchMasterDetails',
  
  /**
   * Get today's dashboard data
   * Route: userSurveyor/getToadyDashboardData
   */
  ToadyDashboardData: 'userSurveyor/getToadyDashboardData',
} as const;

console.log('[DashboardRoutes] Dashboard routes loaded:', DASHBOARD_ROUTES);

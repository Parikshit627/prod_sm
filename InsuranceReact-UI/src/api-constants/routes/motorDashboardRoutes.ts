/**
 * Motor Dashboard API Routes
 * Contains all motor dashboard API endpoint paths
 */

export const motorDashboardRoutes = {
  /**
   * Motor Dashboard
   * Route: motor/getMotorDashboard
   * Method: GET
   * Params: userSurveyorLoginId, roleId, companyRegGenId, dashboardRange, dashboardType, branchId
   * Purpose: Fetches the detailed list of motor survey cases for the dashboard table
   */
  Motor_Dashboard: 'motor/getMotorDashboard',
} as const;

console.log('[MotorDashboardRoutes] Motor dashboard routes loaded:', motorDashboardRoutes);

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../api-constants';
import { motorDashboardRoutes } from '../api-constants/routes/motorDashboardRoutes';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Motor Dashboard Request Params
 */
export interface MotorDashboardParams {
  userSurveyorLoginId: string;
  roleId: string;
  companyRegGenId: string;
  dashboardRange: string; // e.g., "0,50"
  dashboardType: string; // e.g., "all"
  branchId?: string; // Optional/nullable
}

/**
 * Motor Dashboard Case Item
 */
export interface MotorDashboardCase {
  insuranceClaimId: number; // Unique ID of the claim. Used for navigation.
  dateOfIntimation: string; // Date when the claim was intimated.
  referenceNo: string; // Unique reference number. Used for details view.
  insurerAbbreviation: string; // Abbreviation of the insurer.
  policyNo: string; // Policy number.
  claimNo: string; // Claim number.
  deputingOfficeName: string; // Name of the deputing office.
  department: string; // Department type (e.g., Motor).
  type: string; // Vehicle category (e.g., Private, Commercial).
  asset: string; // Vehicle registration number.
  insuredName: string; // Name of the insured.
  surveyLocationName: string; // Name of the workshop/location.
  surveyor: string; // Name of the assigned surveyor.
  branch: string; // Branch name.
  officer: string; // Name of the handling officer.
  updateDate: string; // Date of last update or closure.
  insuredMobileNo: string; // Mobile number of the insured.
}

/**
 * Motor Dashboard Response
 */
export interface MotorDashboardResponse {
  httpStatus: string;
  data: MotorDashboardCase[];
}

// ============================================================================
// Motor Dashboard Service
// ============================================================================

class MotorDashboardService {
  private apiService: AxiosInstance;

  constructor() {
    console.log('[MotorDashboardService] Initializing motor dashboard service');
    this.apiService = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MotorDashboardService] Motor dashboard service initialized');
  }

  /**
   * Get Motor Dashboard Data
   * Fetches the detailed list of motor survey cases for the dashboard table
   */
  async getMotorDashboard(params: MotorDashboardParams): Promise<MotorDashboardResponse> {
    console.log('[MotorDashboardService] Getting motor dashboard data:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('userSurveyorLoginId', params.userSurveyorLoginId);
    queryParams.append('roleId', params.roleId);
    queryParams.append('companyRegGenId', params.companyRegGenId);
    queryParams.append('dashboardRange', params.dashboardRange);
    queryParams.append('dashboardType', params.dashboardType);
    
    if (params.branchId) {
      queryParams.append('branchId', params.branchId);
    }
    
    const route = motorDashboardRoutes.Motor_Dashboard;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MotorDashboardService] Full URL:', fullUrl);
    
    const response: AxiosResponse<MotorDashboardResponse> = await this.apiService.get(fullUrl);
    console.log('[MotorDashboardService] Motor dashboard response:', response.data);
    return response.data;
  }
}

export const motorDashboardService = new MotorDashboardService();

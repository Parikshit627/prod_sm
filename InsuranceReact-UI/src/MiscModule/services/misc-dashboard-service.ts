import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { miscDashboardRoutes } from '../api-constants/routes/miscDashboardRoutes';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Misc Dashboard Request Params
 */
export interface MiscDashboardParams {
  userSurveyorLoginId: string;
  roleId: string;
  companyRegGenId: string;
  dashboardRange: string; // e.g., "0,50"
  dashboardType: string; // e.g., "all"
  branchId?: string; // Optional/nullable
}

/**
 * Misc Dashboard Case Item
 */
export interface MiscDashboardCase {
  insuranceClaimId: number; // Unique ID of the claim. Used for navigation.
  dateOfIntimation: string; // Date when the claim was intimated.
  referenceNo: string; // Unique reference number. Used for details view.
  insurerAbbreviation: string; // Abbreviation of the insurer.
  policyNo: string; // Policy number.
  claimNo: string; // Claim number.
  deputingOfficeName: string; // Name of the deputing office.
  department: string; // Department type (e.g., Miscellaneous)
  type: string; // Case category (e.g., Jewelry, Electronics, etc.)
  asset: string; // Asset description or identifier.
  insuredName: string; // Name of the insured.
  surveyLocationName: string; // Name of the survey location.
  surveyor: string; // Name of the assigned surveyor.
  branch: string; // Branch name.
  officer: string; // Name of the handling officer.
  updateDate: string; // Date of last update or closure.
  insuredMobileNo: string; // Mobile number of the insured.
}

/**
 * Misc Dashboard Response
 */
export interface MiscDashboardResponse {
  httpStatus: string;
  data: MiscDashboardCase[];
}

/**
 * Misc Case Details Request Params
 */
export interface MiscCaseDetailsParams {
  referenceNo: string;
  insuranceClaimId: number;
}

/**
 * Misc Case Details Response
 */
export interface MiscCaseDetailsResponse {
  httpStatus: string;
  data: {
    referenceNo: string;
    insuranceClaimId: number;
    // Add more fields as needed based on your API response
    [key: string]: any;
  };
}

/**
 * Cattle Dashboard Request Params
 */
export interface CattleDashboardParams {
  userSurveyorLoginId: string;
  companyRegGenId: string;
  roleId: string; // e.g., "002,001"
  page: number;
  size: number;
  nonMotorType?: string[];
}

/**
 * Cattle Dashboard Case Item
 */
export interface CattleDashboardCase {
  cattleIntimationGenId: number;
  createdDtm: number;
  referenceNo: string;
  dateIntimation: string;
  dateLoss: string;
  placeLoss: string;
  assetDetail: string;
  policyNo: string;
  claimNo: string;
  insurer: string;
  insurerName: string;
  workshopName: string;
  estimatedAmount: number;
  provisionalAmount: number;
  branch: string;
  surveyor: string;
  backOfficer: string;
  createdBy: string | null;
  currentStatus: string | null;
  assignTo: string | null;
  currentStatusDes: string | null;
}

/**
 * Cattle Dashboard Response Data
 */
export interface CattleDashboardData {
  totalPages: number;
  pageSize: number;
  requests: CattleDashboardCase[];
  totalRequests: number;
  currentPage: number;
}

/**
 * Cattle Dashboard Response
 */
export interface CattleDashboardResponse {
  message: string;
  data: CattleDashboardData;
  httpStatus: string;
  name: string | null;
}

// ============================================================================
// Misc Dashboard Service
// ============================================================================

class MiscDashboardService {
  private apiService: AxiosInstance;

  constructor() {
    console.log('[MiscDashboardService] Initializing misc dashboard service');
    this.apiService = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MiscDashboardService] Misc dashboard service initialized');
  }

  /**
   * Get Misc Dashboard Data
   * Fetches the detailed list of miscellaneous survey cases for the dashboard table
   */
  async getMiscDashboard(params: MiscDashboardParams): Promise<MiscDashboardResponse> {
    console.log('[MiscDashboardService] Getting misc dashboard data:', params);

    const queryParams = new URLSearchParams();
    queryParams.append('userSurveyorLoginId', params.userSurveyorLoginId);
    queryParams.append('roleId', params.roleId);
    queryParams.append('companyRegGenId', params.companyRegGenId);
    queryParams.append('dashboardRange', params.dashboardRange);
    queryParams.append('dashboardType', params.dashboardType);

    if (params.branchId) {
      queryParams.append('branchId', params.branchId);
    }

    const route = miscDashboardRoutes.Misc_Dashboard;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;

    console.log('[MiscDashboardService] Full URL:', fullUrl);

    const response: AxiosResponse<MiscDashboardResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscDashboardService] Misc dashboard response:', response.data);
    return response.data;
  }

  /**
   * Get Misc Case Details
   * Fetches detailed information for a specific miscellaneous case
   */
  async getMiscCaseDetails(params: MiscCaseDetailsParams): Promise<MiscCaseDetailsResponse> {
    console.log('[MiscDashboardService] Getting misc case details:', params);

    const queryParams = new URLSearchParams();
    queryParams.append('referenceNo', params.referenceNo);
    queryParams.append('insuranceClaimId', params.insuranceClaimId.toString());

    const route = miscDashboardRoutes.Get_Misc_Case_Details;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;

    console.log('[MiscDashboardService] Full URL:', fullUrl);

    const response: AxiosResponse<MiscCaseDetailsResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscDashboardService] Misc case details response:', response.data);
    return response.data;
  }

  /**
   * Get Cattle Dashboard Data
   * Fetches paginated list of cattle intimation cases for the dashboard
   */
  async getCattleDashboardData(params: CattleDashboardParams): Promise<CattleDashboardResponse> {
    console.log('[MiscDashboardService] Getting cattle dashboard data:', params);

    const queryParams = new URLSearchParams();
    queryParams.append('userSurveyorLoginId', params.userSurveyorLoginId);
    queryParams.append('companyRegGenId', params.companyRegGenId);
    queryParams.append('roleId', params.roleId);
    queryParams.append('page', params.page.toString());
    queryParams.append('size', params.size.toString());
    if (params.nonMotorType && params.nonMotorType.length > 0) {
      params.nonMotorType.forEach((type) => {
        queryParams.append('nonMotorType', type);
      });
    }


    const route = miscDashboardRoutes.Get_Cattle_Dashboard_Data;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;

    console.log('[MiscDashboardService] Full URL:', fullUrl);

    const response: AxiosResponse<CattleDashboardResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscDashboardService] Cattle dashboard response:', response.data);
    return response.data;
  }
}

export const miscDashboardService = new MiscDashboardService();
/**
 * Master Data Service
 * Service layer for master data management API calls
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl, MASTER_DATA_ROUTES } from '../api-constants';

/**
 * Master Data API Request/Response Types
 */

// ============================================
// UPDATE INSURER DATA
// ============================================

/**
 * Update Insurer Data Request
 */
export interface UpdateInsurerDataRequest {
  sr?: number;
  insurerAbbreviation: string;
  insurerName: string;
  gstNumber: string;
  state: string;
  district: string;
  pinCode: string;
  location: string;
  save_for: string; // e.g., "Add Insurer Data"
}

/**
 * Update Insurer Data Response
 */
export interface UpdateInsurerDataResponse {
  httpStatus: string;
  message: string;
}

// ============================================
// UPDATE WORKSHOP
// ============================================

/**
 * Update Workshop Request
 */
export interface UpdateWorkshopRequest {
  sr?: number;
  officeName: string;
  gstNumber: string;
  state: string;
  district: string;
  pinCode: string;
  location: string;
  stateCode: string;
  save_for: string; // e.g., "Add Workshop"
}

/**
 * Update Workshop Response
 */
export interface UpdateWorkshopResponse {
  httpStatus: string;
  message: string;
}

// ============================================
// UPDATE CLAIM PROCESSING OFFICE
// ============================================

/**
 * Update Claim Processing Office Request
 */
export interface UpdateClaimProcessingRequest {
  sr?: number;
  insurerAbbreviation: string;
  insurerName: string;
  officeCode: string;
  officeName: string;
  gstNumber: string;
  state: string;
  district: string;
  pinCode: string;
  location: string;
  stateCode: string;
  save_for: string; // e.g., "Add Claim Processing Office"
}

/**
 * Update Claim Processing Office Response
 */
export interface UpdateClaimProcessingResponse {
  httpStatus: string;
  message: string;
}

// ============================================
// UPDATE UNDERWRITING OFFICE
// ============================================

/**
 * Update Underwriting Office Request
 */
export interface UpdateUnderwritingOfficeRequest {
  sr?: number;
  insurerAbbreviation: string;
  insurerName: string;
  officeCode: string;
  officeName: string;
  gstNumber: string;
  state: string;
  district: string;
  pinCode: string;
  location: string;
  stateCode: string;
  save_for: string; // e.g., "Add Under Writing Office"
}

/**
 * Update Underwriting Office Response
 */
export interface UpdateUnderwritingOfficeResponse {
  httpStatus: string;
  message: string;
}

// ============================================
// UPDATE BRANCH DETAILS
// ============================================

/**
 * Update Branch Details Request
 */
export interface UpdateBranchDetailsRequest {
  branchGenId?: number;
  branchAbbreviation: string;
  branchName: string;
  contactNumbers: string;
  brancheEmail: string;
  branchAddress: string;
  companyGenId: string;
  state: string;
  district: string;
  pinCode: number;
  location: string;
  stateCode: string;
}

/**
 * Update Branch Details Response
 */
export interface UpdateBranchDetailsResponse {
  httpStatus: string;
  message: string;
}

// ============================================
// SAVE MASTER DATA
// ============================================

/**
 * Save Master Data Request
 */
export interface SaveMasterDataRequest {
  pic?: string;
  insurerAbbreviation?: string;
  insurerName?: string;
  officeCode?: string;
  officeName?: string;
  contactNumbers?: string;
  emailId?: string;
  panNumber?: string;
  aadharNumber?: string;
  bankName?: string;
  ifscCode?: string;
  accountNumber?: string;
  gstNumber?: string;
  state: string;
  district: string;
  pinCode: string;
  landMark?: string;
  location?: string;
  stateCode?: string;
  save_for: string; // e.g., "Add Insurer Data", "Add Workshop", etc.
}

/**
 * Save Master Data Response
 */
export interface SaveMasterDataResponse {
  httpStatus: string;
  message: string;
}

// ============================================
// SAVE BRANCH DETAILS
// ============================================

/**
 * Save Branch Details Request
 */
export interface SaveBranchDetailsRequest {
  branchAbbreviation: string;
  branchName: string;
  contactNumbers: string;
  brancheEmail: string;
  branchAddress: string;
  companyGenId: string;
  state: string;
  district: string;
  pinCode: string;
  landMark?: string;
  location: string;
  stateCode: string;
}

/**
 * Save Branch Details Response
 */
export interface SaveBranchDetailsResponse {
  httpStatus: string;
  message: string;
}

// ============================================
// CHECK DUPLICATE INSURER DETAILS
// ============================================

/**
 * Check Duplicate Insurer Details Request
 */
export interface CheckDuplicateInsurerDetailsRequest {
  abbreviation?: string;
  insurer?: string;
}

/**
 * Check Duplicate Insurer Details Response
 */
export interface CheckDuplicateInsurerDetailsResponse {
  httpStatus: string; // "CONFLICT" or "OK"
  message: string;
}

// ============================================
// CHECK DUPLICATE CLAIM PROCESSING OFFICE
// ============================================

/**
 * Check Duplicate Claim Processing Office Request
 */
export interface CheckDuplicateClaimProcessingOfficeRequest {
  claimProcessingOfficeCode?: string;
  claimProcessingOfficeName?: string;
}

/**
 * Check Duplicate Claim Processing Office Response
 */
export interface CheckDuplicateClaimProcessingOfficeResponse {
  httpStatus: string; // "CONFLICT" or "OK"
  message: string;
}

// ============================================
// CHECK DUPLICATE UNDERWRITING OFFICE
// ============================================

/**
 * Check Duplicate Underwriting Office Request
 */
export interface CheckDuplicateUnderwritingOfficeRequest {
  underwritingOfficeCode?: string;
  underwritingOfficeName?: string;
}

/**
 * Check Duplicate Underwriting Office Response
 */
export interface CheckDuplicateUnderwritingOfficeResponse {
  httpStatus: string; // "CONFLICT" or "OK"
  message: string;
}

// ============================================
// SERVICE CLASS
// ============================================

/**
 * Master Data Service Class
 * Handles all master data management API calls
 */
class MasterDataService {
  private axiosInstance: AxiosInstance;

  constructor() {
    console.log('[MasterDataService] Initializing MasterDataService');
    this.axiosInstance = axios.create({
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Build Query String from Parameters
   */
  private buildQueryString(params: Record<string, any>): string {
    console.log('[MasterDataService] Building query string from params:', params);
    return Object.entries(params)
      .filter(([_, value]) => value !== undefined && value !== null)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');
  }

  /**
   * Update Insurer Data
   * Updates existing insurer details
   * 
   * @param request - Update insurer data payload
   * @returns Promise<UpdateInsurerDataResponse>
   */
  async updateInsurerData(request: UpdateInsurerDataRequest): Promise<UpdateInsurerDataResponse> {
    console.log('[MasterDataService] updateInsurerData called');
    console.log('[MasterDataService] Request payload:', request);

    const route = MASTER_DATA_ROUTES.Update_Insurer_Data;
    const url = buildMainApiUrl(route);

    console.log('[MasterDataService] Full URL:', url);

    try {
      const response: AxiosResponse<UpdateInsurerDataResponse> = await this.axiosInstance.post(url, request);
      console.log('[MasterDataService] ✅ updateInsurerData response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[MasterDataService] ❌ updateInsurerData error:', error);
      throw error;
    }
  }

  /**
   * Update Workshop
   * Updates existing workshop details
   * 
   * @param request - Update workshop payload
   * @returns Promise<UpdateWorkshopResponse>
   */
  async updateWorkshop(request: UpdateWorkshopRequest): Promise<UpdateWorkshopResponse> {
    console.log('[MasterDataService] updateWorkshop called');
    console.log('[MasterDataService] Request payload:', request);

    const route = MASTER_DATA_ROUTES.Update_Workshop;
    const url = buildMainApiUrl(route);

    console.log('[MasterDataService] Full URL:', url);

    try {
      const response: AxiosResponse<UpdateWorkshopResponse> = await this.axiosInstance.post(url, request);
      console.log('[MasterDataService] ✅ updateWorkshop response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[MasterDataService] ❌ updateWorkshop error:', error);
      throw error;
    }
  }

  /**
   * Update Claim Processing Office
   * Updates claim processing office details
   * 
   * @param request - Update claim processing office payload
   * @returns Promise<UpdateClaimProcessingResponse>
   */
  async updateClaimProcessing(request: UpdateClaimProcessingRequest): Promise<UpdateClaimProcessingResponse> {
    console.log('[MasterDataService] updateClaimProcessing called');
    console.log('[MasterDataService] Request payload:', request);

    const route = MASTER_DATA_ROUTES.Update_Claim_Processing;
    const url = buildMainApiUrl(route);

    console.log('[MasterDataService] Full URL:', url);

    try {
      const response: AxiosResponse<UpdateClaimProcessingResponse> = await this.axiosInstance.post(url, request);
      console.log('[MasterDataService] ✅ updateClaimProcessing response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[MasterDataService] ❌ updateClaimProcessing error:', error);
      throw error;
    }
  }

  /**
   * Update Underwriting Office
   * Updates underwriting office details
   * 
   * @param request - Update underwriting office payload
   * @returns Promise<UpdateUnderwritingOfficeResponse>
   */
  async updateUnderwritingOffice(request: UpdateUnderwritingOfficeRequest): Promise<UpdateUnderwritingOfficeResponse> {
    console.log('[MasterDataService] updateUnderwritingOffice called');
    console.log('[MasterDataService] Request payload:', request);

    const route = MASTER_DATA_ROUTES.Update_Underwritting_Office;
    const url = buildMainApiUrl(route);

    console.log('[MasterDataService] Full URL:', url);

    try {
      const response: AxiosResponse<UpdateUnderwritingOfficeResponse> = await this.axiosInstance.post(url, request);
      console.log('[MasterDataService] ✅ updateUnderwritingOffice response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[MasterDataService] ❌ updateUnderwritingOffice error:', error);
      throw error;
    }
  }

  /**
   * Update Branch Details
   * Updates branch details
   * 
   * @param request - Update branch details payload
   * @returns Promise<UpdateBranchDetailsResponse>
   */
  async updateBranchDetails(request: UpdateBranchDetailsRequest): Promise<UpdateBranchDetailsResponse> {
    console.log('[MasterDataService] updateBranchDetails called');
    console.log('[MasterDataService] Request payload:', request);

    const route = MASTER_DATA_ROUTES.Update_Branch_Details;
    const url = buildMainApiUrl(route);

    console.log('[MasterDataService] Full URL:', url);

    try {
      const response: AxiosResponse<UpdateBranchDetailsResponse> = await this.axiosInstance.post(url, request);
      console.log('[MasterDataService] ✅ updateBranchDetails response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[MasterDataService] ❌ updateBranchDetails error:', error);
      throw error;
    }
  }

  /**
   * Save Master Data
   * Saves new master data (Insurer, Workshop, etc., based on save_for field)
   * 
   * @param request - Save master data payload
   * @returns Promise<SaveMasterDataResponse>
   */
  async saveMasterData(request: SaveMasterDataRequest): Promise<SaveMasterDataResponse> {
    console.log('[MasterDataService] saveMasterData called');
    console.log('[MasterDataService] Request payload:', request);
    console.log('[MasterDataService] save_for:', request.save_for);

    const route = MASTER_DATA_ROUTES.Save_Master_Data;
    const url = buildMainApiUrl(route);

    console.log('[MasterDataService] Full URL:', url);

    try {
      const response: AxiosResponse<SaveMasterDataResponse> = await this.axiosInstance.post(url, request);
      console.log('[MasterDataService] ✅ saveMasterData response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[MasterDataService] ❌ saveMasterData error:', error);
      throw error;
    }
  }

  /**
   * Save Branch Details
   * Saves new branch details
   * 
   * @param request - Save branch details payload
   * @returns Promise<SaveBranchDetailsResponse>
   */
  async saveBranchDetails(request: SaveBranchDetailsRequest): Promise<SaveBranchDetailsResponse> {
    console.log('[MasterDataService] saveBranchDetails called');
    console.log('[MasterDataService] Request payload:', request);

    const route = MASTER_DATA_ROUTES.Save_Branch_Details;
    const url = buildMainApiUrl(route);

    console.log('[MasterDataService] Full URL:', url);

    try {
      const response: AxiosResponse<SaveBranchDetailsResponse> = await this.axiosInstance.post(url, request);
      console.log('[MasterDataService] ✅ saveBranchDetails response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[MasterDataService] ❌ saveBranchDetails error:', error);
      throw error;
    }
  }

  /**
   * Check Duplicate Insurer Details
   * Checks for duplicate insurer details
   * 
   * @param request - Check duplicate insurer details parameters
   * @returns Promise<CheckDuplicateInsurerDetailsResponse>
   */
  async checkDuplicateInsurerDetails(
    request: CheckDuplicateInsurerDetailsRequest
  ): Promise<CheckDuplicateInsurerDetailsResponse> {
    console.log('[MasterDataService] checkDuplicateInsurerDetails called');
    console.log('[MasterDataService] Request params:', request);

    const route = MASTER_DATA_ROUTES.Check_Duplicate_Insure_Details;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(request);
    const fullUrl = `${url}?${queryString}`;

    console.log('[MasterDataService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<CheckDuplicateInsurerDetailsResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[MasterDataService] ✅ checkDuplicateInsurerDetails response:', response.data);
      console.log('[MasterDataService] Status:', response.data.httpStatus);
      return response.data;
    } catch (error) {
      console.error('[MasterDataService] ❌ checkDuplicateInsurerDetails error:', error);
      throw error;
    }
  }

  /**
   * Check Duplicate Claim Processing Office
   * Checks for duplicate claim processing office details
   * 
   * @param request - Check duplicate claim processing office parameters
   * @returns Promise<CheckDuplicateClaimProcessingOfficeResponse>
   */
  async checkDuplicateClaimProcessingOffice(
    request: CheckDuplicateClaimProcessingOfficeRequest
  ): Promise<CheckDuplicateClaimProcessingOfficeResponse> {
    console.log('[MasterDataService] checkDuplicateClaimProcessingOffice called');
    console.log('[MasterDataService] Request params:', request);

    const route = MASTER_DATA_ROUTES.Check_Duplicate_Claim_Processing_Office;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(request);
    const fullUrl = `${url}?${queryString}`;

    console.log('[MasterDataService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<CheckDuplicateClaimProcessingOfficeResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[MasterDataService] ✅ checkDuplicateClaimProcessingOffice response:', response.data);
      console.log('[MasterDataService] Status:', response.data.httpStatus);
      return response.data;
    } catch (error) {
      console.error('[MasterDataService] ❌ checkDuplicateClaimProcessingOffice error:', error);
      throw error;
    }
  }

  /**
   * Check Duplicate Underwriting Office
   * Checks for duplicate underwriting office details
   * 
   * @param request - Check duplicate underwriting office parameters
   * @returns Promise<CheckDuplicateUnderwritingOfficeResponse>
   */
  async checkDuplicateUnderwritingOffice(
    request: CheckDuplicateUnderwritingOfficeRequest
  ): Promise<CheckDuplicateUnderwritingOfficeResponse> {
    console.log('[MasterDataService] checkDuplicateUnderwritingOffice called');
    console.log('[MasterDataService] Request params:', request);

    const route = MASTER_DATA_ROUTES.Check_Duplicate_Underwriting_Office;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(request);
    const fullUrl = `${url}?${queryString}`;

    console.log('[MasterDataService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<CheckDuplicateUnderwritingOfficeResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[MasterDataService] ✅ checkDuplicateUnderwritingOffice response:', response.data);
      console.log('[MasterDataService] Status:', response.data.httpStatus);
      return response.data;
    } catch (error) {
      console.error('[MasterDataService] ❌ checkDuplicateUnderwritingOffice error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const masterDataService = new MasterDataService();

console.log('[MasterDataService] MasterDataService initialized and exported');

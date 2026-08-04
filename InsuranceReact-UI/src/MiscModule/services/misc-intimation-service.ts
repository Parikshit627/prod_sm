import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { miscIntimationRoutes } from '../api-constants/routes/miscIntimationRoutes';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Get Intimation Data Request Params
 */
export interface GetIntimationDataParams {
  referenceNo: string;
  insuranceClaimId: number;
}

/**
 * Intimation Data Structure
 */
export interface IntimationData {
  // Claimant Details
  claimantName?: string;
  claimantAddress?: string;
  claimantMobile?: string;
  claimantEmail?: string;

  // Policy Details
  policyNo?: string;
  insurerName?: string;
  claimNo?: string;
  dateOfLoss?: string;
  dateOfIntimation?: string;

  // Asset Details
  assetDescription?: string;
  assetValue?: string;
  lossDescription?: string;

  // Survey Details
  surveyorName?: string;
  surveyDate?: string;
  surveyLocation?: string;

  // Additional fields
  [key: string]: any;
}

/**
 * Get Intimation Data Response
 */
export interface GetIntimationDataResponse {
  httpStatus: string;
  data: IntimationData;
}

/**
 * Save Intimation Data Request
 */
export interface SaveIntimationDataRequest {
  referenceNo: string;
  insuranceClaimId: number;
  intimationData: IntimationData;
}

/**
 * Save Intimation Data Response
 */
export interface SaveIntimationDataResponse {
  httpStatus: string;
  message: string;
  data?: any;
}

/**
 * Update Intimation Status Request
 */
export interface UpdateIntimationStatusRequest {
  referenceNo: string;
  insuranceClaimId: number;
  status: string; // e.g., "completed", "pending"
  completed: boolean;
}

/**
 * Update Intimation Status Response
 */
export interface UpdateIntimationStatusResponse {
  httpStatus: string;
  message: string;
}

/**
 * Branch Master Details Data Structure
 */
export interface BranchMasterDetails {
  branchGenId: number;
  brancheEmail: string;
  contactNumbers: string;
  district: string;
  pinCode: number;
  branchAbbreviation: string;
  branchName: string;
  branchAddress: string;
  companyGenId: string;
  location: string;
  stateCode: number;
  state: string;
}

/**
 * Get Branch Master Details Request Params
 */
export interface GetBranchMasterDetailsParams {
  companyGenId: string;
  branchName?: string;
}

/**
 * Get Branch Master Details Response
 */
export interface GetBranchMasterDetailsResponse {
  message: string;
  data: BranchMasterDetails[];
  httpStatus: string;
  name: string | null;
}

/**
 * User By Branch Data Structure
 */
export interface UserByBranch {
  professionalType: string;
  fullName: string;
  regId: number;
  emailId: string;
  phoneNo: number;
}

/**
 * Get User By Branch Request Params
 */
export interface GetUserByBranchParams {
  branchId: number;
  companyGenId: string;
  professionalType: 'Surveyor' | 'back-office';
}

/**
 * Get User By Branch Response
 */
export interface GetUserByBranchResponse {
  message: string;
  data: UserByBranch[];
  httpStatus: string;
  name: string | null;
  login: boolean;
}

/**
 * Insurer Details Data Structure
 */
export interface InsurerDetails {
  pincode: string;
  address: string;
  city: string;
  insurer: string;
  gstn: string | null;
  state: string;
  abbreviation: string;
  sr: number;
}

/**
 * Get Insurer All Details Request Params
 */
export interface GetInsurerAllDetailsParams {
  abbreviation?: string;
}

/**
 * Get Insurer All Details Response
 */
export interface GetInsurerAllDetailsResponse {
  message: string;
  data: InsurerDetails[];
  httpStatus: string;
  name: string | null;
}

/**
 * Office Details Data Structure (Used for both Underwriting and Claim Processing offices)
 */
export interface OfficeDetails {
  pincode: number;
  office_name: string;
  address: string;
  city: string;
  gstn: string;
  office_code: string;
  insurer_abbreviation: string;
  insurer_name: string;
  state: string;
  state_code: number;
  sr: number;
}

/**
 * Get Office Request Params (Used for both APIs)
 */
export interface GetOfficeParams {
  officeCode: string;
}

/**
 * Get Office Response (Used for both APIs)
 */
export interface GetOfficeResponse {
  message: string;
  data: OfficeDetails[];
  httpStatus: string;
  name: string | null;
}

/**
 * Cattle Comments Model
 */
export interface CattleCommentModel {
  timeAdded: string;
  comments: string;
  createdBy?: string;
  createdDtm?: string
}

/**
 * Cattle Intimation Metadata
 */
export interface CattleIntimationMetadata {
  cattleIntimationGenId: number;
  referenceNo: string;
  companyGenId: string;
  createdBy: string;
  updatedBy: string | null;
}

/**
 * Cattle Intimation Details Data Structure
 */
export interface CattleIntimationDetails {
  nonMotorType: string;
  surveyType: string;
  dateIntimation: string;
  dateLoss: string;
  lossTime: string;     
  lossDuration: string;
  dateSurvey: string;    // ← ADD
  placeLoss: string;
  assetDetail: string;
  policyStart: string;
  policyTime: string;
  policyEnd: string;
  policyNo: string;
  claimNo: string;
  tempRefNo: string;
  insuranceGenId?: string | number;
  insurer: string;
  insurerName: string;
  deputingOffice: string;
  deputingOfficeName: string;
  deputingAddress: string;
  underwritingOffice: string;
  underwritingOfficeName: string;
  underwritingAddress: string;
  insuredName: string;
  insuredMobile: string;
  insuredEmail: string;
  insuredAddress: string;
  insuredPAN: string;
  insuredAadhaar: string;
  insuredGSTN: string;
  insuredAccountNo: string;
  insuredBankName: string;
  insuredIFSC: string;
  workshopName: string;
  workshopMobile: string;
  workshopEmail: string;
  workshopAddress: string;
  workshopPinCode: string;
  workshopGSTN: string;
  workshopType: string;
  workshopAccountNo: string;
  workshopBankName: string;
  workshopIFSC: string;
  estimateDate: string;
  estimatedAmount: number;
  provisionalAmount: number;
  branch: string;
  branchId?: number | null;
  surveyor: string;
  surveyorRegId?: number | null;
  surveyorMobile: string;
  surveyorEmail: string;
  surveyorSignUUID: string;
  backOfficer: string;
  backOfficerRegId?: number | null;
  backOfficerMobile: string;
  backOfficerEmail: string;
  currentStatus: number;
  currentStatusDes: string;
  cattleCommentsModel: CattleCommentModel[];
  metaData: CattleIntimationMetadata;
}

/**
 * Get Cattle Intimation Details Request Params
 */
export interface GetCattleIntimationDetailsParams {
  cattleIntimationGenId: number;
}

/**
 * Get Cattle Intimation Details Response
 */
export interface GetCattleIntimationDetailsResponse {
  message: string;
  data: CattleIntimationDetails;
  httpStatus: string;
  name: string | null;
}

/**
 * Save Cattle Intimation Details Request
 */
export interface SaveCattleIntimationDetailsRequest {
  nonMotorType: string;
  surveyType: string;
  dateIntimation: string;
  dateLoss: string;
  lossTime: string;      
  lossDuration: string;
  dateSurvey: string;    
  placeLoss: string;
  assetDetail: string;
  policyStart: string;
  policyTime: string;
  policyEnd: string;
  policyNo: string;
  claimNo: string;
  tempRefNo: string;
  insurer: string;
  insurerName: string;
  deputingOffice: string;
  deputingOfficeName: string;
  deputingAddress: string;
  underwritingOffice: string;
  underwritingOfficeName: string;
  underwritingAddress: string;
  insuredName: string;
  insuredMobile: string;
  insuredEmail: string;
  insuredAddress: string;
  insuredPAN: string;
  insuredAadhaar: string;
  insuredGSTN: string;
  insuredAccountNo: string;
  insuredBankName: string;
  insuredIFSC: string;
  workshopName: string;
  workshopMobile: string;
  workshopEmail: string;
  workshopAddress: string;
  workshopPinCode: string;
  workshopGSTN: string;
  workshopType: string;
  workshopAccountNo: string;
  workshopBankName: string;
  workshopIFSC: string;
  estimateDate: string;
  estimatedAmount: number;
  provisionalAmount: number;
  branch: string;
  branchId: number | null;
  surveyor: string;
  surveyorRegId: number | null;
  surveyorMobile: string;
  surveyorEmail: string;
  surveyorSignUUID: string;
  backOfficer: string;
  backOfficerRegId: number | null;
  backOfficerMobile: string;
  backOfficerEmail: string;
  cattleCommentsModel: CattleCommentModel[];
  metaData: {
    cattleIntimationGenId: number | null;
    referenceNo: string | null;
    createdAt: string;
    regCode: string;
    companyGenId: string;
    createdBy: string;
    updatedBy: string | null;
  };
}

/**
 * Save Cattle Intimation Details Response
 */
export interface SaveCattleIntimationDetailsResponse {
  message: string;
  data?: any;
  httpStatus: string;
  name: string | null;
}

// ============================================================================
// Misc Intimation Service
// ============================================================================

class MiscIntimationService {
  private apiService: AxiosInstance;

  constructor() {
    console.log('[MiscIntimationService] Initializing misc intimation service');
    this.apiService = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MiscIntimationService] Misc intimation service initialized');
  }

  /**
   * Get Intimation Data
   * Fetches intimation details for a miscellaneous case
   */
  async getIntimationData(params: GetIntimationDataParams): Promise<GetIntimationDataResponse> {
    console.log('[MiscIntimationService] Getting intimation data:', params);

    const queryParams = new URLSearchParams();
    queryParams.append('referenceNo', params.referenceNo);
    queryParams.append('insuranceClaimId', params.insuranceClaimId.toString());

    const route = miscIntimationRoutes.Get_Intimation_Data;
    const baseUrl = buildMainApiUrl(route);
    
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;

    console.log('[MiscIntimationService] Full URL:', fullUrl);

    const response: AxiosResponse<GetIntimationDataResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscIntimationService] Intimation data response:', response.data);
    return response.data;
  }

  /**
   * Save Intimation Data
   * Saves or updates intimation information for a miscellaneous case
   */
  async saveIntimationData(request: SaveIntimationDataRequest): Promise<SaveIntimationDataResponse> {
    console.log('[MiscIntimationService] Saving intimation data:', request);

    const route = miscIntimationRoutes.Save_Intimation_Data;
    const url = buildMainApiUrl(route);

    console.log('[MiscIntimationService] POST URL:', url);

    const response: AxiosResponse<SaveIntimationDataResponse> = await this.apiService.post(url, request);
    console.log('[MiscIntimationService] Save intimation data response:', response.data);
    return response.data;
  }

  /**
   * Update Intimation Status
   * Updates the status of the intimation tab
   */
  async updateIntimationStatus(request: UpdateIntimationStatusRequest): Promise<UpdateIntimationStatusResponse> {
    console.log('[MiscIntimationService] Updating intimation status:', request);

    const route = miscIntimationRoutes.Update_Intimation_Status;
    const url = buildMainApiUrl(route);

    console.log('[MiscIntimationService] PUT URL:', url);

    const response: AxiosResponse<UpdateIntimationStatusResponse> = await this.apiService.put(url, request);
    console.log('[MiscIntimationService] Update intimation status response:', response.data);
    return response.data;
  }

  /**
   * Get Branch Master Details
   * Fetches branch master details for a company
   */
  async getBranchMasterDetails(params: GetBranchMasterDetailsParams): Promise<GetBranchMasterDetailsResponse> {
    console.log('[MiscIntimationService] Getting branch master details:', params);

    const queryParams = new URLSearchParams();
    queryParams.append('companyGenId', params.companyGenId);
    // Always append branchName, even if it's an empty string
    queryParams.append('branchName', params.branchName || '');

    const route = miscIntimationRoutes.Get_Branch_Master_Details;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;

    console.log('[MiscIntimationService] Full URL:', fullUrl);

    const response: AxiosResponse<GetBranchMasterDetailsResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscIntimationService] Branch master details response:', response.data);
    return response.data;
  }

  /**
   * Get User By Branch
   * Fetches users by branch for a company
   */
  async getUserByBranch(params: GetUserByBranchParams): Promise<GetUserByBranchResponse> {
    console.log('[MiscIntimationService] Getting user by branch:', params);

    const queryParams = new URLSearchParams();
    queryParams.append('branchId', params.branchId.toString());
    queryParams.append('companyGenId', params.companyGenId);
    queryParams.append('professionalType', params.professionalType);

    const route = miscIntimationRoutes.Get_User_By_Branch;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;

    console.log('[MiscIntimationService] Full URL:', fullUrl);

    const response: AxiosResponse<GetUserByBranchResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscIntimationService] User by branch response:', response.data);
    return response.data;
  }

  /**
   * Get Insurer All Details
   * Fetches all insurer details
   */
  async getInsurerAllDetails(params: GetInsurerAllDetailsParams): Promise<GetInsurerAllDetailsResponse> {
    console.log('[MiscIntimationService] Getting insurer all details:', params);

    const queryParams = new URLSearchParams();
    // Always append abbreviation, even if it's an empty string
    queryParams.append('abbreviation', params.abbreviation || '');

    const route = miscIntimationRoutes.Get_Insurer_All_Details;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;

    console.log('[MiscIntimationService] Full URL:', fullUrl);

    const response: AxiosResponse<GetInsurerAllDetailsResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscIntimationService] Insurer all details response:', response.data);
    return response.data;
  }

  /**
   * Get All UnderWriting Office
   * Fetches all underwriting office details for an insurer
   */
  async getAllUnderWritingOffice(params: GetOfficeParams): Promise<GetOfficeResponse> {
    console.log('[MiscIntimationService] Getting underwriting office details:', params);

    const queryParams = new URLSearchParams();
    queryParams.append('officeCode', params.officeCode);

    const route = miscIntimationRoutes.Get_All_UnderWriting_Office;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;

    console.log('[MiscIntimationService] Full URL:', fullUrl);

    const response: AxiosResponse<GetOfficeResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscIntimationService] Underwriting office response:', response.data);
    return response.data;
  }

  /**
   * Get All Claim Processing Office
   * Fetches all claim processing office details for an insurer
   */
  async getAllClaimProcessingOffice(params: GetOfficeParams): Promise<GetOfficeResponse> {
    console.log('[MiscIntimationService] Getting claim processing office details:', params);

    const queryParams = new URLSearchParams();
    queryParams.append('officeCode', params.officeCode);

    const route = miscIntimationRoutes.Get_All_Claim_Processing_Office;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;

    console.log('[MiscIntimationService] Full URL:', fullUrl);

    const response: AxiosResponse<GetOfficeResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscIntimationService] Claim processing office response:', response.data);
    return response.data;
  }

  /**
   * Get Cattle Intimation Details
   * Fetches cattle intimation details
   */
  async getCattleIntimationDetails(params: GetCattleIntimationDetailsParams): Promise<GetCattleIntimationDetailsResponse> {
    console.log('[MiscIntimationService] Getting cattle intimation details:', params);

    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', params.cattleIntimationGenId.toString());

    const route = miscIntimationRoutes.Get_Cattle_Intimation_Details;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;

    console.log('[MiscIntimationService] Full URL:', fullUrl);

    const response: AxiosResponse<GetCattleIntimationDetailsResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscIntimationService] Cattle intimation details response:', response.data);
    return response.data;
  }

  /**
   * Save Cattle Intimation Details
   * Saves or updates cattle intimation details
   */
  async saveCattleIntimationDetails(request: SaveCattleIntimationDetailsRequest): Promise<SaveCattleIntimationDetailsResponse> {
    console.log('[MiscIntimationService] Saving cattle intimation details:', request);

    const route = miscIntimationRoutes.Save_Cattle_Intimation_Details;
    const url = buildMainApiUrl(route);

    console.log('[MiscIntimationService] POST URL:', url);

    const response: AxiosResponse<SaveCattleIntimationDetailsResponse> = await this.apiService.post(url, request);
    console.log('[MiscIntimationService] Save cattle intimation details response:', response.data);
    return response.data;
  }
}

export const miscIntimationService = new MiscIntimationService();
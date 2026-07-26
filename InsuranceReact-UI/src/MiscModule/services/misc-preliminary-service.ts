import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { miscPreliminaryRoutes } from '../api-constants/routes/miscPreliminaryRoutes';

// ============================================================================
// TypeScript Interfaces - Cattle About Policy
// ============================================================================

/**
 * Header Section Data Structure
 */
export interface HeaderSection {
  policyNumber: string;
  activeStatus: string;
  closeProximity: string;
  vb64: string;
}

/**
 * Insurance Policy Particulars Data Structure
 */
export interface InsurancePolicyParticulars {
  insurerName: string;
  insurerAddress: string;
  insuredNamePolicy: string;
  insuredAddressPolicy: string;
  typeOfPolicy: string;
  locationInPolicy: string;
  typeOfPolicyG: string;
  anyOtherPolicy: string;
}

/**
 * Insurance Policy Particulars Checkboxes
 */
export interface InsurancePolicyParticularsCheckboxes {
  A_insurerName: string;
  B_insurerAddress: string;
  C_insuredName: string;
  D_insuredAddress: string;
  E_typeOfPolicy: string;
  F_locationInPolicy: string;
  G_typeOfPolicyG: string;
  H_anyOtherPolicy: string;
}

/**
 * Subject Matter Details Data Structure
 */
export interface SubjectMatterDetails {
  assetInProposal: string;
  identification: string;
  additionalDescription: string;
  totalSumInsured: string;
  relevantSiAsset: string;
  underInsurance: string;
}

/**
 * Subject Matter Checkboxes
 */
export interface SubjectMatterCheckboxes {
  '2_1A_assetInProposal': string;
  '2_1B_identification': string;
  '2_1C_additionalDescription': string;
  '2_1D_totalSumInsured': string;
  '2_1E_relevantSiAsset': string;
  '2_1F_underInsurance': string;
}

/**
 * Coverage And Clauses Data Structure
 */
export interface CoverageAndClauses {
  policyCoverage: string;
  expressClause: string;
  excessClause: string;
}

/**
 * Coverage Checkboxes
 */
export interface CoverageCheckboxes {
  '2_2A_policyCoverage': string;
  '2_2B_expressClause': string;
  '2_2C_excessClause': string;
}

/**
 * Location Of Property Data Structure
 */
export interface LocationOfProperty {
  latitude: string;
  longitude: string;
  propertyAddress: string;
  northDescription: string;
  westDescription: string;
  eastDescription: string;
  southDescription: string;
}

/**
 * Cattle Policy Data Structure (Complete Form Data)
 */
export interface CattlePolicyData {
  headerSection: HeaderSection;
  insurancePolicyParticulars: InsurancePolicyParticulars;
  insurancePolicyParticularsCheckboxes: InsurancePolicyParticularsCheckboxes;
  subjectMatterDetails: SubjectMatterDetails;
  subjectMatterCheckboxes: SubjectMatterCheckboxes;
  coverageAndClauses: CoverageAndClauses;
  coverageCheckboxes: CoverageCheckboxes;
  locationOfProperty: LocationOfProperty;
}

/**
 * Cattle Policy Metadata
 */
export interface CattlePolicyMetadata {
  formVersion: string;
  companyGenId: string;
  totalCheckboxes: number;
  cattleIntimationGenId: number;
}

/**
 * Save Cattle About Policy Request
 */
export interface SaveCattleAboutPolicyRequest {
  data: CattlePolicyData;
  metadata: CattlePolicyMetadata;
}

/**
 * Save Cattle About Policy Response
 */
export interface SaveCattleAboutPolicyResponse {
  message: string;
  data: {
    data: CattlePolicyData;
    metadata: CattlePolicyMetadata;
  };
  httpStatus: string;
  name: string | null;
}

/**
 * Get Cattle About Policy Request Params
 */
export interface GetCattleAboutPolicyParams {
  cattleIntimationGenId: number;
}

/**
 * Get Cattle About Policy Response (Success)
 */
export interface GetCattleAboutPolicyResponse {
  message: string;
  data: {
    data: CattlePolicyData;
    metadata: CattlePolicyMetadata;
  } | null;
  httpStatus: string;
  name: string | null;
}

// ============================================================================
// Misc Preliminary Service
// ============================================================================

class MiscPreliminaryService {
  private apiService: AxiosInstance;

  constructor() {
    console.log('[MiscPreliminaryService] Initializing misc preliminary service');
    this.apiService = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MiscPreliminaryService] Misc preliminary service initialized');
  }

  /**
   * Save Cattle About Policy Details
   * Saves or updates cattle policy details including all sections
   */
  async saveCattleAboutPolicy(request: SaveCattleAboutPolicyRequest): Promise<SaveCattleAboutPolicyResponse> {
    console.log('[MiscPreliminaryService] Saving cattle about policy details:', request);
    
    const route = miscPreliminaryRoutes.Save_Cattle_About_Policy;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscPreliminaryService] POST URL:', url);
    
    const response: AxiosResponse<SaveCattleAboutPolicyResponse> = await this.apiService.post(url, request);
    console.log('[MiscPreliminaryService] Save cattle about policy response:', response.data);
    return response.data;
  }

  /**
   * Get Cattle About Policy Details
   * Fetches cattle policy details by cattleIntimationGenId
   */
  async getCattleAboutPolicy(params: GetCattleAboutPolicyParams): Promise<GetCattleAboutPolicyResponse> {
    console.log('[MiscPreliminaryService] Getting cattle about policy details:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', params.cattleIntimationGenId.toString());
    
    const route = miscPreliminaryRoutes.Get_Cattle_About_Policy;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscPreliminaryService] Full URL:', fullUrl);
    
    const response: AxiosResponse<GetCattleAboutPolicyResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscPreliminaryService] Cattle about policy response:', response.data);
    return response.data;
  }
}

export const miscPreliminaryService = new MiscPreliminaryService();

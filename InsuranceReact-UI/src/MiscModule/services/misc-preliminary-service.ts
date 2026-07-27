import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { miscPreliminaryRoutes } from '../api-constants/routes/miscPreliminaryRoutes';

// ============================================================================
// TypeScript Interfaces - Cattle About Policy
// ============================================================================

export interface HeaderSection {
  policyNumber: string;
  activeStatus: string;
  closeProximity: string;
  vb64: string;
}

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

export interface SubjectMatterDetails {
  assetInProposal: string;
  identification: string;
  additionalDescription: string;
  totalSumInsured: string;
  relevantSiAsset: string;
  underInsurance: string;
}

export interface SubjectMatterCheckboxes {
  '2_1A_assetInProposal': string;
  '2_1B_identification': string;
  '2_1C_additionalDescription': string;
  '2_1D_totalSumInsured': string;
  '2_1E_relevantSiAsset': string;
  '2_1F_underInsurance': string;
}

export interface CoverageAndClauses {
  policyCoverage: string;
  expressClause: string;
  excessClause: string;
}

export interface CoverageCheckboxes {
  '2_2A_policyCoverage': string;
  '2_2B_expressClause': string;
  '2_2C_excessClause': string;
}

export interface LocationOfProperty {
  latitude: string;
  longitude: string;
  propertyAddress: string;
  northDescription: string;
  westDescription: string;
  eastDescription: string;
  southDescription: string;
}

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

export interface CattlePolicyMetadata {
  formVersion: string;
  companyGenId: string;
  totalCheckboxes: number;
  cattleIntimationGenId: number;
}

export interface SaveCattleAboutPolicyRequest {
  data: CattlePolicyData;
  metadata: CattlePolicyMetadata;
}

export interface SaveCattleAboutPolicyResponse {
  message: string;
  data: {
    data: CattlePolicyData;
    metadata: CattlePolicyMetadata;
  };
  httpStatus: string;
  name: string | null;
}

export interface GetCattleAboutPolicyParams {
  cattleIntimationGenId: number;
}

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
// NEW: TypeScript Interfaces - Marine About Policy
// ============================================================================

export interface MarinePolicyDetails {
  headerSection: {
    policyNumber: string;
    activeStatus: string;
    closeProximity: string;
    vb64: string;
  };

  insurancePolicyParticulars: {
    typeOfPolicy: string;
    policyNoPeriod: string;
    totalSumInsured: string;
    limitPerTransit: string;
    limitPerLocation: string;
  };

  declarationDetails: {
    documentNoDate: string;
    natureOfGoods: string;
    valueOfGoods: string;
    identificationMark: string;
    otherDetails: string;
  };

  coverageClauses: {
    inlandTransitClauses: string;
    internationalClauses: string;
    warrantiesAddons: string;
    excess: string;
  };

  checkboxes: Record<string, string>;
}

export interface MarinePolicyData {
  pageSection: string;
  marineDetails: MarinePolicyDetails;
}

export interface MarinePolicyMetadata {
  formVersion: string;
  companyGenId: string;
  cattleIntimationGenId: number;
}

export interface SaveMarineAboutPolicyRequest {
  data: MarinePolicyData;
  metadata: MarinePolicyMetadata;
}

export interface SaveMarineAboutPolicyResponse {
  message: string;
  data: {
    data: MarinePolicyData;
    metadata: MarinePolicyMetadata;
  };
  httpStatus: string;
  name: string | null;
}

// ============================================================================
// Misc Preliminary Service Implementation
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
   */
  async saveCattleAboutPolicy(request: SaveCattleAboutPolicyRequest): Promise<SaveCattleAboutPolicyResponse> {
    console.log('[MiscPreliminaryService] Saving cattle about policy details:', request);
    const route = miscPreliminaryRoutes.Save_Cattle_About_Policy;
    const url = buildMainApiUrl(route);
    
    const response: AxiosResponse<SaveCattleAboutPolicyResponse> = await this.apiService.post(url, request);
    return response.data;
  }

  /**
   * Get Cattle About Policy Details
   */
  async getCattleAboutPolicy(params: GetCattleAboutPolicyParams): Promise<GetCattleAboutPolicyResponse> {
    console.log('[MiscPreliminaryService] Getting cattle about policy details:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', params.cattleIntimationGenId.toString());
    
    const route = miscPreliminaryRoutes.Get_Cattle_About_Policy;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    const response: AxiosResponse<GetCattleAboutPolicyResponse> = await this.apiService.get(fullUrl);
    return response.data;
  }

  // ==========================================================================
  // NEW OPERATIONAL MATRIX: MARINE CARGO ENDPOINTS
  // ==========================================================================

  /**
   * Save Marine About Policy Details
   */
  async saveMarineAboutPolicy(request: SaveMarineAboutPolicyRequest): Promise<SaveMarineAboutPolicyResponse> {
    console.log('[MiscPreliminaryService] Orchestrating save Marine policy request:', request);
    
    // NOTE: Map this key placeholder to your standard routes configuration file (e.g. Save_Marine_About_Policy)
    const route = miscPreliminaryRoutes.Save_Marine_About_Policy;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscPreliminaryService] POST URL for Marine Content:', url);
    
    const response: AxiosResponse<SaveMarineAboutPolicyResponse> = await this.apiService.post(url, request);
    console.log('[MiscPreliminaryService] Marine policy saved callback response:', response.data);
    return response.data;
  }

  /**
   * Get Marine About Policy Details
   */
  async getMarineAboutPolicy(params: GetCattleAboutPolicyParams): Promise<any> {
    console.log('[MiscPreliminaryService] Fetching Marine about policy configurations:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', params.cattleIntimationGenId.toString());
    
    const route = miscPreliminaryRoutes.Get_Marine_About_Policy;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    const response: AxiosResponse<any> = await this.apiService.get(fullUrl);
    return response.data;
  }
}

export const miscPreliminaryService = new MiscPreliminaryService();
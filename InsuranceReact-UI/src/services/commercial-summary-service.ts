import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../api-constants';
import { commercialSummaryRoutes } from '../api-constants/routes/commercialSummaryRoutes';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Part List Calculation (Depreciation) Params
 */
export interface PartListCalculationParams {
  metalCode: string; // Part calculation type (e.g., 'M', 'P', 'G')
  companyGenId: string;
  insurenceGenId: string;
}

export interface PartListCalculationResponse {
  httpStatus: string;
  data: {
    materialType: string; // Depreciation value
  };
}

/**
 * Assessment Pro Parts View Params
 */
export interface AssessmentProPartsViewParams {
  companyGenId: string;
  insurenceGenId: string;
}

export interface InvoiceDetails {
  invoiceNumber: string;
  amount: number;
  issuedOn: string;
  receivedOn: string;
}

export interface PartItem {
  id?: number;
  partName: string;
  partCode: string;
  quantity: number;
  rate: number;
  amount: number;
  depreciation: number;
  assessedAmount: number;
  [key: string]: any;
}

export interface AssessmentProPartsViewResponse {
  httpStatus: string;
  data: {
    invoice: InvoiceDetails;
    policyType: 'Zero Dep' | 'Normal';
    gstOnEstimate: boolean;
    parts: PartItem[];
  };
}

/**
 * Assessment Pro Labour View Params
 */
export interface AssessmentProLabourViewParams {
  companyGenId: string;
  insurenceGenId: string;
}

export interface LabourItem {
  id?: number;
  description: string;
  hours: number;
  rate: number;
  amount: number;
  [key: string]: any;
}

export interface AssessmentProLabourViewResponse {
  httpStatus: string;
  data: {
    accidentLabour: boolean;
    paintLabour: boolean;
    labour: LabourItem[];
  };
}

/**
 * Assessment Pro Parts Save Payload
 */
export interface AssessmentProPartsSavePayload {
  companyGenId: string;
  insurenceGenId: string;
  invoice: InvoiceDetails;
  parts: PartItem[];
  totals: {
    totalEstimate: number;
    totalDepreciation: number;
    totalAssessed: number;
    gst: number;
    grandTotal: number;
  };
  policyType: string;
  gstOnEstimate: boolean;
}

export interface AssessmentProPartsSaveResponse {
  httpStatus: string;
  data: PartItem[]; // Returned saved parts with IDs
}

/**
 * Assessment Pro Labour Save Payload
 */
export interface AssessmentProLabourSavePayload {
  companyGenId: string;
  insurenceGenId: string;
  labour: LabourItem[];
  totals: {
    totalHours: number;
    totalAmount: number;
    gst: number;
    grandTotal: number;
  };
  accidentLabour: boolean;
  paintLabour: boolean;
}

export interface AssessmentProLabourSaveResponse {
  httpStatus: string;
  data: LabourItem[]; // Returned saved labour rows with IDs
}

/**
 * Assessment Pro Parts Delete Params
 */
export interface AssessmentProPartsDeleteParams {
  id: number;
  insurenceGenId: string;
}

export interface AssessmentProPartsDeleteResponse {
  httpStatus: string;
  message?: string;
}

// ============================================================================
// Commercial Summary Service
// ============================================================================

class CommercialSummaryService {
  private apiService: AxiosInstance;

  constructor() {
    console.log('[CommercialSummaryService] Initializing commercial summary service');
    this.apiService = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[CommercialSummaryService] Commercial summary service initialized');
  }

  /**
   * Part List Calculation (Depreciation)
   * Fetches depreciation percentage for a specific part type (Metal, Plastic, Glass, etc.)
   */
  async getPartListCalculation(params: PartListCalculationParams): Promise<PartListCalculationResponse> {
    console.log('[CommercialSummaryService] Getting part list calculation (depreciation):', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('metalCode', params.metalCode);
    queryParams.append('companyGenId', params.companyGenId);
    queryParams.append('insurenceGenId', params.insurenceGenId);
    
    const route = commercialSummaryRoutes.Part_List_Calculation;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[CommercialSummaryService] Full URL:', fullUrl);
    
    const response: AxiosResponse<PartListCalculationResponse> = await this.apiService.get(fullUrl);
    console.log('[CommercialSummaryService] Part list calculation response:', response.data);
    return response.data;
  }

  /**
   * Assessment Pro Parts View
   * Fetches saved parts assessment data, including invoice details, policy type, and parts list
   */
  async getAssessmentProPartsView(params: AssessmentProPartsViewParams): Promise<AssessmentProPartsViewResponse> {
    console.log('[CommercialSummaryService] Getting assessment pro parts view:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('companyGenId', params.companyGenId);
    queryParams.append('insurenceGenId', params.insurenceGenId);
    
    const route = commercialSummaryRoutes.Asesment_Pro_Parts_View;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[CommercialSummaryService] Full URL:', fullUrl);
    
    const response: AxiosResponse<AssessmentProPartsViewResponse> = await this.apiService.get(fullUrl);
    console.log('[CommercialSummaryService] Assessment pro parts view response:', response.data);
    return response.data;
  }

  /**
   * Assessment Pro Labour View
   * Fetches saved labour assessment data, including accidental/paint labour toggles and labour list
   */
  async getAssessmentProLabourView(params: AssessmentProLabourViewParams): Promise<AssessmentProLabourViewResponse> {
    console.log('[CommercialSummaryService] Getting assessment pro labour view:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('companyGenId', params.companyGenId);
    queryParams.append('insurenceGenId', params.insurenceGenId);
    
    const route = commercialSummaryRoutes.Asesment_Pro_Labour_View;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[CommercialSummaryService] Full URL:', fullUrl);
    
    const response: AxiosResponse<AssessmentProLabourViewResponse> = await this.apiService.get(fullUrl);
    console.log('[CommercialSummaryService] Assessment pro labour view response:', response.data);
    return response.data;
  }

  /**
   * Assessment Pro Parts Save
   * Saves parts assessment data, including invoice details and calculated totals
   */
  async saveAssessmentProParts(payload: AssessmentProPartsSavePayload): Promise<AssessmentProPartsSaveResponse> {
    console.log('[CommercialSummaryService] Saving assessment pro parts:', payload);
    
    const route = commercialSummaryRoutes.Asesment_Pro_Parts_Save;
    const url = buildMainApiUrl(route);
    
    console.log('[CommercialSummaryService] Full URL:', url);
    
    const response: AxiosResponse<AssessmentProPartsSaveResponse> = await this.apiService.post(url, payload);
    
    console.log('[CommercialSummaryService] Save assessment pro parts response:', response.data);
    return response.data;
  }

  /**
   * Assessment Pro Labour Save
   * Saves labour assessment data and calculated totals
   */
  async saveAssessmentProLabour(payload: AssessmentProLabourSavePayload): Promise<AssessmentProLabourSaveResponse> {
    console.log('[CommercialSummaryService] Saving assessment pro labour:', payload);
    
    const route = commercialSummaryRoutes.Asesment_Pro_Labour_Save;
    const url = buildMainApiUrl(route);
    
    console.log('[CommercialSummaryService] Full URL:', url);
    
    const response: AxiosResponse<AssessmentProLabourSaveResponse> = await this.apiService.post(url, payload);
    
    console.log('[CommercialSummaryService] Save assessment pro labour response:', response.data);
    return response.data;
  }

  /**
   * Assessment Pro Parts Delete
   * Deletes a specific part row from the assessment
   */
  async deleteAssessmentProPart(params: AssessmentProPartsDeleteParams): Promise<AssessmentProPartsDeleteResponse> {
    console.log('[CommercialSummaryService] Deleting assessment pro part:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('id', params.id.toString());
    queryParams.append('insurenceGenId', params.insurenceGenId);
    
    const route = commercialSummaryRoutes.Assesment_Pro_Parts_Delete;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[CommercialSummaryService] Full URL:', fullUrl);
    
    const response: AxiosResponse<AssessmentProPartsDeleteResponse> = await this.apiService.delete(fullUrl);
    console.log('[CommercialSummaryService] Delete assessment pro part response:', response.data);
    return response.data;
  }
}

export const commercialSummaryService = new CommercialSummaryService();

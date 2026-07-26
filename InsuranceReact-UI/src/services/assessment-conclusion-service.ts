/**
 * Assessment Conclusion Service
 * Service layer for assessment conclusion API calls
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl, ASSESSMENT_CONCLUSION_ROUTES } from '../api-constants';

/**
 * Assessment Conclusion API Request/Response Types
 */

// ============================================
// CALCULATION LABOUR TOTAL
// ============================================

/**
 * Calculation Labour Total Request Parameters
 */
export interface CalculationLabourTotalRequest {
  companyGenId: string;
  insurenceGenId: string;
}

/**
 * Calculation Labour Total Response Data
 */
export interface CalculationLabourTotalData {
  totalPaint25Part: number;
  totalGstPaint25Part: number;
  totalEstimated: number;
  totalEstimateGst: number;
  totalAllowedLabourT: number;
  totalLabourGstT: number;
  totalPaint75Labour: number;
  totalGstPaint75Labour: number;
  totalPaintEstimate?: number;
  totalPaintEstimateGst?: number;
}

/**
 * Calculation Labour Total Response
 */
export interface CalculationLabourTotalResponse {
  httpStatus: string;
  data: CalculationLabourTotalData;
}

// ============================================
// FIND CALCULATION TOTAL
// ============================================

/**
 * Find Calculation Total Request Parameters
 */
export interface FindCalculationTotalRequest {
  companyGenId: string;
  insurenceGenId: string;
}

/**
 * Find Calculation Total Response Data
 */
export interface FindCalculationTotalData {
  totalEstimated: number;
  totalGst: number;
  totalExTax: number;
  totalAllowed: number;
  totalExDep: number;
  totalExAllowed: number;
  totalAssessed: number;
  totalTaxPaid: number;
  totalMetalParts: number;
  totalMetalGst: number;
  policyType: string; // "Normal" or "NonNormal"
}

/**
 * Find Calculation Total Response
 */
export interface FindCalculationTotalResponse {
  httpStatus: string;
  data: FindCalculationTotalData;
}

// ============================================
// CONCLUSION VIEW
// ============================================

/**
 * Conclusion View Request Parameters
 */
export interface ConclusionViewRequest {
  companyGenId: string;
  insurenceGenId: string;
}

/**
 * Conclusion View Response Data
 */
export interface ConclusionViewData {
  observation: string;
  surveyInspectionDetails: string;
  notes: string;
  concludingRemark: string;
  towingCharges: number;
  towingChargesFinal: number;
  salvageCharges: number;
  averageClause: number;
  compulsoryExcess: number;
  voluntaryImposedExcess: number;
  metalPartPercent: number;
  assessmentpercent: number;
  cashlessStatus: string;
  accidentalLabourDepreciation: number;
  paintLabour75Depreciation: number;
  accidentalLabourActualAllowed: number;
  paintLabour75ActualAllowed: number;
}

/**
 * Conclusion View Response
 */
export interface ConclusionViewResponse {
  httpStatus: string;
  data: ConclusionViewData;
}

// ============================================
// CONCLUSION SAVE
// ============================================

/**
 * Conclusion Save Request Parameters
 */
export interface ConclusionSaveRequest {
  // Estimate Details
  totalEstParts: number;
  paintMaterial25: number;
  accidentalLabour: number;
  paintLabour75: number;
  totalEstimate: number;
  towingCharges: number;
  grandTotal: number;

  // Total Parts Assessment
  totalEstPartsGrossAllowed: number;
  totalEstPartsDepreciation: number;
  totalEstPartsActualAllowed: number;
  totalEstPartsGST: number;
  totalEstPartsAssessed: number;

  // Paint Material 25%
  paintMaterial25GrossAllowed: number;
  paintMaterial25Depreciation: number;
  paintMaterial25ActualAllowed: number;
  paintMaterial25GST: number;
  paintMaterial25Assessed: number;

  // Accidental Labour
  accidentalLabourGrossAllowed: number;
  accidentalLabourDepreciation: number;
  accidentalLabourActualAllowed: number;
  accidentalLabourGST: number;
  accidentalLabourAssessed: number;

  // Paint Labour 75%
  paintLabour75GrossAllowed: number;
  paintLabour75Depreciation: number;
  paintLabour75ActualAllowed: number;
  paintLabour75GST: number;
  paintLabour75Assessed: number;

  // Gross Loss Assessed
  grossLossAssesedGrossAllowed: number;
  grossLossAssesedDepreciation: number;
  grossLossAssesedActualAllowed: number;
  grossLossAssesedAppliedGST: number;
  grossLossAssesedAssessed: number;

  // Deductions & Final
  towingChargesFinal: number;
  imt23Deduction: number;
  salvageCharges: number;
  subTotal: number;
  averageClause: number;
  compulsoryExcess: number;
  voluntaryImposedExcess: number;
  netLossAssessed: number;

  // Additional Data
  cashlessStatus: string;
  metalPartPercent: number;
  assessmentpercent: number;
  halfIMT21I: number;
  halfIMT21II: number;
  observation?: string;
  surveyInspectionDetails?: string;
  notes?: string;
  concludingRemark?: string;
  companyGenId: string;
  insurenceGenId: string;
}

/**
 * Conclusion Save Response
 */
export interface ConclusionSaveResponse {
  httpStatus: string;
  status: string;
  statusCode: number;
  message: string;
}

// ============================================
// SERVICE CLASS
// ============================================

/**
 * Assessment Conclusion Service Class
 * Handles all assessment conclusion API calls
 */
class AssessmentConclusionService {
  private axiosInstance: AxiosInstance;

  constructor() {
    console.log('[AssessmentConclusionService] Initializing AssessmentConclusionService');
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
    console.log('[AssessmentConclusionService] Building query string from params:', params);
    return Object.entries(params)
      .filter(([_, value]) => value !== undefined && value !== null)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');
  }

  /**
   * Get Calculation Labour Total
   * Fetches calculated labour assessment totals including paint material splits,
   * accidental labour, and paint labour with GST breakdowns
   * 
   * @param request - Request parameters (companyGenId, insurenceGenId)
   * @returns Promise<CalculationLabourTotalResponse>
   */
  async getCalculationLabourTotal(
    request: CalculationLabourTotalRequest
  ): Promise<CalculationLabourTotalResponse> {
    console.log('[AssessmentConclusionService] getCalculationLabourTotal called with:', request);

    const route = ASSESSMENT_CONCLUSION_ROUTES.Calculation_Labour_Total;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(request);
    const fullUrl = `${url}?${queryString}`;

    console.log('[AssessmentConclusionService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<CalculationLabourTotalResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[AssessmentConclusionService] ✅ getCalculationLabourTotal response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[AssessmentConclusionService] ❌ getCalculationLabourTotal error:', error);
      throw error;
    }
  }

  /**
   * Get Find Calculation Total
   * Fetches total parts assessment calculations including gross allowed,
   * depreciation, actual allowed, GST, and assessed amounts
   * 
   * @param request - Request parameters (companyGenId, insurenceGenId)
   * @returns Promise<FindCalculationTotalResponse>
   */
  async getFindCalculationTotal(
    request: FindCalculationTotalRequest
  ): Promise<FindCalculationTotalResponse> {
    console.log('[AssessmentConclusionService] getFindCalculationTotal called with:', request);

    const route = ASSESSMENT_CONCLUSION_ROUTES.Find_Calculation_Total;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(request);
    const fullUrl = `${url}?${queryString}`;

    console.log('[AssessmentConclusionService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<FindCalculationTotalResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[AssessmentConclusionService] ✅ getFindCalculationTotal response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[AssessmentConclusionService] ❌ getFindCalculationTotal error:', error);
      throw error;
    }
  }

  /**
   * Get Conclusion View
   * Fetches saved assessment conclusion data including text fields,
   * rates, charges, and excess amounts
   * 
   * @param request - Request parameters (companyGenId, insurenceGenId)
   * @returns Promise<ConclusionViewResponse>
   */
  async getConclusionView(
    request: ConclusionViewRequest
  ): Promise<ConclusionViewResponse> {
    console.log('[AssessmentConclusionService] getConclusionView called with:', request);

    const route = ASSESSMENT_CONCLUSION_ROUTES.Conclusion_View;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(request);
    const fullUrl = `${url}?${queryString}`;

    console.log('[AssessmentConclusionService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<ConclusionViewResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[AssessmentConclusionService] ✅ getConclusionView response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[AssessmentConclusionService] ❌ getConclusionView error:', error);
      throw error;
    }
  }

  /**
   * Save Conclusion Assessment
   * Saves complete assessment conclusion data including all calculations,
   * text fields, and final net loss assessed
   * 
   * @param request - Complete assessment conclusion payload
   * @returns Promise<ConclusionSaveResponse>
   */
  async saveConclusionAssessment(
    request: ConclusionSaveRequest
  ): Promise<ConclusionSaveResponse> {
    console.log('[AssessmentConclusionService] saveConclusionAssessment called');
    console.log('[AssessmentConclusionService] Request payload (truncated):', {
      companyGenId: request.companyGenId,
      insurenceGenId: request.insurenceGenId,
      netLossAssessed: request.netLossAssessed,
      grandTotal: request.grandTotal,
      // ... other key fields for logging
    });

    const route = ASSESSMENT_CONCLUSION_ROUTES.Conclusion_Save;
    const url = buildMainApiUrl(route);

    console.log('[AssessmentConclusionService] Full URL:', url);
    console.log('[AssessmentConclusionService] Request body:', request);

    try {
      const response: AxiosResponse<ConclusionSaveResponse> = await this.axiosInstance.post(url, request);
      console.log('[AssessmentConclusionService] ✅ saveConclusionAssessment response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[AssessmentConclusionService] ❌ saveConclusionAssessment error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const assessmentConclusionService = new AssessmentConclusionService();

console.log('[AssessmentConclusionService] AssessmentConclusionService initialized and exported');

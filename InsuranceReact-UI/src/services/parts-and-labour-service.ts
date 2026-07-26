/**
 * Parts and Labour Service
 * Service layer for parts and labour calculation API calls
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl, PARTS_AND_LABOUR_ROUTES } from '../api-constants';

/**
 * Parts and Labour API Request/Response Types
 */

// ============================================
// GET AMOUNT GST CALCULATION
// ============================================

/**
 * Get Amount GST Calculation Request Parameters
 */
export interface GetAmountGSTCalculationParams {
  amount: number;
  gst: number;
  depreciationPercent: number;
}

/**
 * Get Amount GST Calculation Response Data
 */
export interface GetAmountGSTCalculationData {
  totalAmount: number;
  depreciationAmount: number;
  assessedAmount: number;
}

/**
 * Get Amount GST Calculation Response
 */
export interface GetAmountGSTCalculationResponse {
  httpStatus: string;
  data: GetAmountGSTCalculationData;
}

// ============================================
// GET LABOUR CALCULATION (Labour Variant)
// ============================================

/**
 * Get Labour Calculation Request Parameters (Labour Variant)
 */
export interface GetLabourCalculationLabourParams {
  replaceAmount?: number;
  repairAmount?: number;
  labourPercent: number;
}

/**
 * Get Labour Calculation Response Data (Labour Variant)
 */
export interface GetLabourCalculationLabourData {
  replaceGst: number;
  remarks: string;
}

/**
 * Get Labour Calculation Response (Labour Variant)
 */
export interface GetLabourCalculationLabourResponse {
  httpStatus: string;
  data: GetLabourCalculationLabourData;
}

// ============================================
// GET LABOUR CALCULATION (Paint Variant)
// ============================================

/**
 * Get Labour Calculation Request Parameters (Paint Variant)
 */
export interface GetLabourCalculationPaintParams {
  paintEstmate: number;
  lessPaintPercent: number;
}

/**
 * Get Labour Calculation Response Data (Paint Variant)
 */
export interface GetLabourCalculationPaintData {
  allowedPaintAmount: number;
}

/**
 * Get Labour Calculation Response (Paint Variant)
 */
export interface GetLabourCalculationPaintResponse {
  httpStatus: string;
  data: GetLabourCalculationPaintData;
}

// ============================================
// GET AI PROCESSED DETAILS
// ============================================

/**
 * Get AI Processed Details Request Parameters
 */
export interface GetAIProcessedDetailsParams {
  insuranceGenId: string;
}

/**
 * AI Part Item
 */
export interface AIPartItem {
  orderSr: string;
  sr: string;
  hsnCode: string;
  assemblyName: string;
  partType: string;
  depreciation: string;
  estimated: number;
  remarks: string;
  allowed: number;
  gst: string;
  billSr: string;
  withTaxwithTax: number;
  depreciated: number;
  assessed: number;
}

/**
 * AI Labour Item
 */
export interface AILabourItem {
  orderSr: string;
  sr: string;
  labourhsnCode: string;
  labourPartsName: string;
  remark: string;
  loaborEstimated: number;
  replace: number;
  repair: number;
  paintEstimate: number;
  allowed: number;
  less: number;
  comment: string;
  labGst: number;
}

/**
 * Get AI Processed Details Response Data
 */
export interface GetAIProcessedDetailsData {
  parts: AIPartItem[];
  labour: AILabourItem[];
}

/**
 * Get AI Processed Details Response
 */
export interface GetAIProcessedDetailsResponse {
  httpStatus: string;
  data: GetAIProcessedDetailsData;
}

// ============================================
// SERVICE CLASS
// ============================================

/**
 * Parts and Labour Service Class
 * Handles all parts and labour calculation API calls
 */
class PartsAndLabourService {
  private axiosInstance: AxiosInstance;

  constructor() {
    console.log('[PartsAndLabourService] Initializing PartsAndLabourService');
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
    console.log('[PartsAndLabourService] Building query string from params:', params);
    return Object.entries(params)
      .filter(([_, value]) => value !== undefined && value !== null)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');
  }

  /**
   * Get Amount GST Calculation
   * Calculates withTax, depreciation, and assessed amounts for parts
   * 
   * @param params - Calculation parameters (amount, gst, depreciationPercent)
   * @returns Promise<GetAmountGSTCalculationResponse>
   */
  async getAmountGSTCalculation(
    params: GetAmountGSTCalculationParams
  ): Promise<GetAmountGSTCalculationResponse> {
    console.log('[PartsAndLabourService] getAmountGSTCalculation called with params:', params);

    const route = PARTS_AND_LABOUR_ROUTES.Get_Amount_GST_Calculation;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;

    console.log('[PartsAndLabourService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<GetAmountGSTCalculationResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[PartsAndLabourService] ✅ getAmountGSTCalculation response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[PartsAndLabourService] ❌ getAmountGSTCalculation error:', error);
      throw error;
    }
  }

  /**
   * Get Labour Calculation (Labour Variant)
   * Calculates labour GST and remarks for replace/repair labour
   * 
   * @param params - Calculation parameters (replaceAmount, repairAmount, labourPercent)
   * @returns Promise<GetLabourCalculationLabourResponse>
   */
  async getLabourCalculationLabour(
    params: GetLabourCalculationLabourParams
  ): Promise<GetLabourCalculationLabourResponse> {
    console.log('[PartsAndLabourService] getLabourCalculationLabour called with params:', params);

    const route = PARTS_AND_LABOUR_ROUTES.Get_Labour_Calculation;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;

    console.log('[PartsAndLabourService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<GetLabourCalculationLabourResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[PartsAndLabourService] ✅ getLabourCalculationLabour response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[PartsAndLabourService] ❌ getLabourCalculationLabour error:', error);
      throw error;
    }
  }

  /**
   * Get Labour Calculation (Paint Variant)
   * Calculates allowed paint amount based on paint estimate and less percentage
   * 
   * @param params - Calculation parameters (paintEstmate, lessPaintPercent)
   * @returns Promise<GetLabourCalculationPaintResponse>
   */
  async getLabourCalculationPaint(
    params: GetLabourCalculationPaintParams
  ): Promise<GetLabourCalculationPaintResponse> {
    console.log('[PartsAndLabourService] getLabourCalculationPaint called with params:', params);

    const route = PARTS_AND_LABOUR_ROUTES.Get_Labour_Calculation;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;

    console.log('[PartsAndLabourService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<GetLabourCalculationPaintResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[PartsAndLabourService] ✅ getLabourCalculationPaint response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[PartsAndLabourService] ❌ getLabourCalculationPaint error:', error);
      throw error;
    }
  }

  /**
   * Get AI Processed Details
   * Fetches AI-processed parts and labour data to auto-populate the forms
   * 
   * @param params - Request parameters (insuranceGenId)
   * @returns Promise<GetAIProcessedDetailsResponse>
   */
  async getAIProcessedDetails(
    params: GetAIProcessedDetailsParams
  ): Promise<GetAIProcessedDetailsResponse> {
    console.log('[PartsAndLabourService] getAIProcessedDetails called with params:', params);

    const route = PARTS_AND_LABOUR_ROUTES.Get_AI_Processed_Details;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;

    console.log('[PartsAndLabourService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<GetAIProcessedDetailsResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[PartsAndLabourService] ✅ getAIProcessedDetails response:', response.data);
      console.log('[PartsAndLabourService] 📦 Parts count:', response.data.data.parts.length);
      console.log('[PartsAndLabourService] 👷 Labour count:', response.data.data.labour.length);
      return response.data;
    } catch (error) {
      console.error('[PartsAndLabourService] ❌ getAIProcessedDetails error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const partsAndLabourService = new PartsAndLabourService();

console.log('[PartsAndLabourService] PartsAndLabourService initialized and exported');

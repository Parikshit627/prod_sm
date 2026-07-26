/**
 * Report Service
 * Service layer for report generation API calls
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl, buildDmsApiUrl, REPORT_ROUTES } from '../api-constants';

/**
 * Report API Request/Response Types
 */

// Parameters for getting document metadata
export interface GetDocumentsParams {
  companyGenId: string;
  insurenceGenId: string | number;
  docName: string;
}

// Response for getting document metadata
export interface GetDocumentsResponse {
  data: {
    docUuid: string;
    docName: string;
    docType: string;
  };
}

// Common parameters for most report generation APIs
export interface GenerateReportParams {
  insurenceGenId: string | number;
  companyGenId: string;
}

// Bill Report requires additional reference_number parameter
export interface GenerateBillReportParams extends GenerateReportParams {
  reference_number: string;
}

// Parameters for getting file by reference number and UUID
export interface GetFileByReferenceAndUuidParams {
  uuid: string;
  referenceNo: string;
  uploadType?: string; // Optional, defaults to "report"
}

// Response for getting file by reference number and UUID
export interface GetFileByReferenceAndUuidResponse {
  data: {
    base64Data: string;
  };
}

// Common response structure for all report generation APIs
export interface GenerateReportResponse {
  data: {
    docUuid: string;
  };
}

// ============================================
// GET DOCUMENT FROM DMS (PROFILE PICTURE / LOGO)
// ============================================

/**
 * Get Document from DMS Request Parameters
 */
export interface GetDocFromDmsRequest {
  uuid: string;
}

/**
 * Get Document from DMS Response
 */
export interface GetDocFromDmsResponse {
  base64Data: string;
}

/**
 * Report Service Class
 */
class ReportService {
  private axiosInstance: AxiosInstance;

  constructor() {
    console.log('[ReportService] Initializing Report Service');
    
    // Create axios instance for main API
    this.axiosInstance = axios.create({
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('[ReportService] Axios instance created for main API');
  }

  /**
   * Get Final Document Submission (Get document metadata for previewing)
   * GET request with parameters in query string
   */
  async getDocuments(params: GetDocumentsParams): Promise<AxiosResponse<GetDocumentsResponse>> {
    console.log('[ReportService] getDocuments called with params:', params);
    
    const url = buildMainApiUrl(REPORT_ROUTES.Get_Documents);
    const fullUrl = `${url}?companyGenId=${params.companyGenId}&insurenceGenId=${params.insurenceGenId}&docName=${params.docName}`;
    
    console.log('[ReportService] API URL:', fullUrl);
    console.log('[ReportService] Making GET request...');
    
    const response = await this.axiosInstance.get<GetDocumentsResponse>(fullUrl);
    
    console.log('[ReportService] getDocuments response:', response.data);
    return response;
  }

  /**
   * Generate Spot or Final Report (Non-Commercial vehicles)
   * POST request with null payload, parameters in query string
   */
  async generateSpotFinalReport(params: GenerateReportParams): Promise<AxiosResponse<GenerateReportResponse>> {
    console.log('[ReportService] generateSpotFinalReport called with params:', params);
    
    const url = buildMainApiUrl(REPORT_ROUTES.Generate_Spot_Final_Report);
    const fullUrl = `${url}?insurenceGenId=${params.insurenceGenId}&companyGenId=${params.companyGenId}`;
    
    console.log('[ReportService] API URL:', fullUrl);
    console.log('[ReportService] Making POST request with null payload...');
    
    const response = await this.axiosInstance.post<GenerateReportResponse>(fullUrl, null);
    
    console.log('[ReportService] generateSpotFinalReport response:', response.data);
    return response;
  }

  /**
   * Generate Commercial Final Report (Commercial vehicles)
   * POST request with null payload, parameters in query string
   */
  async generateCommercialReport(params: GenerateReportParams): Promise<AxiosResponse<GenerateReportResponse>> {
    console.log('[ReportService] generateCommercialReport called with params:', params);
    
    const url = buildMainApiUrl(REPORT_ROUTES.Generate_Commercial_Report);
    const fullUrl = `${url}?insurenceGenId=${params.insurenceGenId}&companyGenId=${params.companyGenId}`;
    
    console.log('[ReportService] API URL:', fullUrl);
    console.log('[ReportService] Making POST request with null payload...');
    
    const response = await this.axiosInstance.post<GenerateReportResponse>(fullUrl, null);
    
    console.log('[ReportService] generateCommercialReport response:', response.data);
    return response;
  }

  /**
   * Generate Re-Inspection (RI) Report
   * POST request with null payload, parameters in query string
   */
  async generateRIReport(params: GenerateReportParams): Promise<AxiosResponse<GenerateReportResponse>> {
    console.log('[ReportService] generateRIReport called with params:', params);
    
    const url = buildMainApiUrl(REPORT_ROUTES.Generate_RI_Report);
    const fullUrl = `${url}?insurenceGenId=${params.insurenceGenId}&companyGenId=${params.companyGenId}`;
    
    console.log('[ReportService] API URL:', fullUrl);
    console.log('[ReportService] Making POST request with null payload...');
    
    const response = await this.axiosInstance.post<GenerateReportResponse>(fullUrl, null);
    
    console.log('[ReportService] generateRIReport response:', response.data);
    return response;
  }

  /**
   * Generate Scrutiny Sheet Report
   * POST request with null payload, parameters in query string
   */
  async generateScrutinySheetReport(params: GenerateReportParams): Promise<AxiosResponse<GenerateReportResponse>> {
    console.log('[ReportService] generateScrutinySheetReport called with params:', params);
    
    const url = buildMainApiUrl(REPORT_ROUTES.Generate_Scrutiny_Sheet_Report);
    const fullUrl = `${url}?insurenceGenId=${params.insurenceGenId}&companyGenId=${params.companyGenId}`;
    
    console.log('[ReportService] API URL:', fullUrl);
    console.log('[ReportService] Making POST request with null payload...');
    
    const response = await this.axiosInstance.post<GenerateReportResponse>(fullUrl, null);
    
    console.log('[ReportService] generateScrutinySheetReport response:', response.data);
    return response;
  }

  /**
   * Generate Bill Report
   * POST request with null payload, parameters in query string
   * Note: Requires additional reference_number parameter
   */
  async generateBillReport(params: GenerateBillReportParams): Promise<AxiosResponse<GenerateReportResponse>> {
    console.log('[ReportService] generateBillReport called with params:', params);
    
    const url = buildMainApiUrl(REPORT_ROUTES.Generate_Bill_Report);
    const fullUrl = `${url}?insurenceGenId=${params.insurenceGenId}&reference_number=${params.reference_number}&companyGenId=${params.companyGenId}`;
    
    console.log('[ReportService] API URL:', fullUrl);
    console.log('[ReportService] Making POST request with null payload...');
    
    const response = await this.axiosInstance.post<GenerateReportResponse>(fullUrl, null);
    
    console.log('[ReportService] generateBillReport response:', response.data);
    return response;
  }

  /**
   * Generate Detailed Assessment Report (Non-Commercial vehicles)
   * POST request with null payload, parameters in query string
   */
  async generateDetailedAssessmentReport(params: GenerateReportParams): Promise<AxiosResponse<GenerateReportResponse>> {
    console.log('[ReportService] generateDetailedAssessmentReport called with params:', params);
    
    const url = buildMainApiUrl(REPORT_ROUTES.Generate_Detailed_Assessment_Report);
    const fullUrl = `${url}?insurenceGenId=${params.insurenceGenId}&companyGenId=${params.companyGenId}`;
    
    console.log('[ReportService] API URL:', fullUrl);
    console.log('[ReportService] Making POST request with null payload...');
    
    const response = await this.axiosInstance.post<GenerateReportResponse>(fullUrl, null);
    
    console.log('[ReportService] generateDetailedAssessmentReport response:', response.data);
    return response;
  }

  /**
   * Generate Commercial Detailed Assessment Report (Annexure for Commercial vehicles)
   * POST request with null payload, parameters in query string
   */
  async generateAnnexureCommercial(params: GenerateReportParams): Promise<AxiosResponse<GenerateReportResponse>> {
    console.log('[ReportService] generateAnnexureCommercial called with params:', params);
    
    const url = buildMainApiUrl(REPORT_ROUTES.Generate_Annexure_Commercial);
    const fullUrl = `${url}?insurenceGenId=${params.insurenceGenId}&companyGenId=${params.companyGenId}`;
    
    console.log('[ReportService] API URL:', fullUrl);
    console.log('[ReportService] Making POST request with null payload...');
    
    const response = await this.axiosInstance.post<GenerateReportResponse>(fullUrl, null);
    
    console.log('[ReportService] generateAnnexureCommercial response:', response.data);
    return response;
  }

  /**
   * Get File by Reference Number and UUID (File retrieval from DMS)
   * GET request with parameters in query string
   * Returns file blob/stream for download or preview
   */
  async getFileByReferenceAndUuid(params: GetFileByReferenceAndUuidParams): Promise<AxiosResponse<GetFileByReferenceAndUuidResponse>> {
    console.log('[ReportService] getFileByReferenceAndUuid called with params:', params);
    
    // Default uploadType to "report" if not provided
    const uploadType = params.uploadType || 'report';
    console.log('[ReportService] Using uploadType:', uploadType);
    
    const url = buildDmsApiUrl(REPORT_ROUTES.Get_File_By_Reference_And_Uuid);
    const fullUrl = `${url}?uuid=${params.uuid}&referenceNo=${params.referenceNo}&uploadType=${uploadType}`;
    
    console.log('[ReportService] API URL:', fullUrl);
    console.log('[ReportService] Making GET request for file data...');
    
    const response = await this.axiosInstance.get<GetFileByReferenceAndUuidResponse>(fullUrl);
    
    console.log('[ReportService] getFileByReferenceAndUuid response received');
    console.log('[ReportService] Base64 Data length:', response.data.data.base64Data?.length || 0);
    console.log('[ReportService] Base64 Data preview:', response.data.data.base64Data?.substring(0, 100) + '...');
    return response;
  }

  /**
   * Get Document from DMS (Profile Picture / Logo)
   * POST request with JSON body containing uuid
   * Returns base64 encoded image data
   */
  async getDocFromDms(request: GetDocFromDmsRequest): Promise<AxiosResponse<GetDocFromDmsResponse>> {
    console.log('[ReportService] getDocFromDms called with request:', request);
    
    const url = buildDmsApiUrl(REPORT_ROUTES.Alfresco_DMS_Get);
    
    console.log('[ReportService] API URL:', url);
    console.log('[ReportService] Request body:', request);
    console.log('[ReportService] Making POST request for DMS document...');
    
    const response = await this.axiosInstance.post<GetDocFromDmsResponse>(url, request);
    
    console.log('[ReportService] ✅ getDocFromDms response received');
    console.log('[ReportService] Base64 Data length:', response.data.base64Data?.length || 0);
    console.log('[ReportService] Base64 Data preview:', response.data.base64Data?.substring(0, 100) + '...');
    return response;
  }
}

// Export singleton instance
export const reportService = new ReportService();

console.log('[ReportService] Report service instance created and exported');
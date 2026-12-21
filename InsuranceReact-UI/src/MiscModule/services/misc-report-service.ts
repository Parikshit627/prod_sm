import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { miscReportRoutes } from '../api-constants/routes/miscReportRoutes';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Generate Misc Report Request
 */
export interface GenerateMiscReportRequest {
  referenceNo: string;
  insuranceClaimId: number;
  reportType?: string; // e.g., "final", "preliminary"
  includePhotos?: boolean;
  includeAppendices?: boolean;
}

/**
 * Generate Misc Report Response
 */
export interface GenerateMiscReportResponse {
  httpStatus: string;
  message: string;
  data: {
    reportId: string;
    reportUrl?: string;
    generatedAt: string;
  };
}

/**
 * Get Report Data Request Params
 */
export interface GetReportDataParams {
  referenceNo: string;
  insuranceClaimId: number;
}

/**
 * Report Data Response
 */
export interface GetReportDataResponse {
  httpStatus: string;
  data: {
    // Intimation Data
    intimation?: any;
    
    // Valuation Data
    valuation?: any;
    
    // Assessment Data
    assessment?: any;
    
    // Conclusion Data
    conclusion?: any;
    
    // Photos
    photos?: any[];
    
    // Additional data
    [key: string]: any;
  };
}

/**
 * Download Report Request Params
 */
export interface DownloadReportParams {
  referenceNo: string;
  reportId: string;
}

/**
 * Report List Item
 */
export interface ReportListItem {
  reportId: string;
  reportType: string;
  generatedAt: string;
  generatedBy: string;
  reportUrl: string;
}

/**
 * Get Report List Request Params
 */
export interface GetReportListParams {
  referenceNo: string;
  insuranceClaimId: number;
}

/**
 * Get Report List Response
 */
export interface GetReportListResponse {
  httpStatus: string;
  data: ReportListItem[];
}

/**
 * Upload File Request Params
 */
export interface UploadFileParams {
  file: File | Blob;
  referenceNo: string;
  uploadType: string; // e.g., "document", "photo", "pdf"
}

/**
 * Upload File Response
 */
export interface UploadFileResponse {
  uuid: string;
  fileName: string;
  base64Data: string | null;
  message: string;
  httpStatus: string | null;
}

/**
 * Document Item for Final Submission
 */
export interface DocumentItem {
  docUuid: string;
  docName: string;
  docType: string;
  docUploadTime: string; // ISO timestamp
}

/**
 * Final Document Submission Request
 */
export interface FinalDocumentSubmissionRequest {
  vehicleNumber: string;
  companyGenId: string;
  referenceNo: string;
  insurenceGenId: string;
  action: string; // e.g., "submit"
  documents: DocumentItem[];
}

/**
 * Final Document Submission Response
 */
export interface FinalDocumentSubmissionResponse {
  httpStatus: string;
  message: string;
  data?: any;
}

/**
 * Fetch Files From FileSystem Request Params
 */
export interface FetchFilesFromFileSystemParams {
  referenceNo: string;
  type: 'images' | 'document' | 'video' | 'report';
  page?: number;
  size?: number;
}

/**
 * File Item from FileSystem
 */
export interface FileSystemFileItem {
  docName: string;
  docType: string;
  base64Data: string;
  fileBytes: string | null;
  uploadType: string;
}

/**
 * Fetch Files From FileSystem Response
 */
export interface FetchFilesFromFileSystemResponse {
  message: string;
  data: FileSystemFileItem[];
}

/**
 * Find Registration Details Request Params
 */
export interface FindRegistrationDetailsParams {
  userName: string;
  companyRegGenId: string;
}

/**
 * Registered User Details
 */
export interface RegisteredUserDetails {
  regId: number;
  authPassword: string;
  emailId: string;
  fullName: string;
  phoneNo: number;
  gender: string | null;
  userName: string;
  professionalType: string;
  registrationBy: string;
  roleId: string;
  createdDate: string;
  pic: string | null;
  panNumber: string;
  aadharNumber: number;
  licenseNumber: string;
  licenseValidity: string | null;
  bankName: string;
  ifscCode: string;
  accountNumber: number;
  gstNumber: string;
  state: string;
  district: string;
  pinCode: number;
  landMark: string;
  location: string;
  workinCity: string | null;
  logoUUID: string;
  logoName: string;
  logoFlag: boolean;
  updateCount: number | null;
  signUUID: string | null;
  signName: string | null;
  updatedDate: string | null;
  companyRegGenId: string;
  insurenceGenId: string | null;
  locked: boolean;
  regCode: string;
  regAbbreviation: string;
}

/**
 * Company Registered Details
 */
export interface CompanyRegisteredDetails {
  registeredId: number;
  companyGenId: string;
  createdDate: string;
  fullName: string;
  password: string;
  emailId: string;
  phoneNo: number;
  state: string;
  district: string;
  pinCode: number;
  landMark: string;
  location: string;
  companyType: string;
  gstNumber: string;
  panNumber: string;
  licenseNumber: string;
  licenseValidity: string | null;
  bankName: string;
  ifscCode: string;
  accountNumber: number;
  logoUUID: string;
  logoName: string;
  logoFlag: boolean;
  signName: string | null;
  signUUID: string | null;
  updateCount: number | null;
  regCode: string;
  regAbbreviation: string;
  updatedDate: string | null;
  moter: boolean;
  eng: boolean;
  fire: boolean;
  marine_cargo: boolean;
  misc: boolean;
  other: boolean;
  analytics: boolean;
  account: boolean;
  stateCode: string;
}

/**
 * Find Registration Details Response
 */
export interface FindRegistrationDetailsResponse {
  message: string;
  data: {
    registered: RegisteredUserDetails | null;
    companyRegistered: CompanyRegisteredDetails | null;
  };
  httpStatus: string;
  name: string | null;
  login?: boolean;
}

/**
 * Save Cattle Report Request Params
 */
export interface SaveCattleReportRequest {
  file: File | Blob;
  cattleIntimationGenId: number;
  docName: string;
}

/**
 * Save Cattle Report Response
 */
export interface SaveCattleReportResponse {
  message: string;
  data: {
    documentId: number;
    docUuid: string;
    docName: string;
    docType: string;
    docUploadTime: string;
    vehicleNumber: string;
    companyGenId: string;
    referenceNo: string;
    insurenceGenId: number;
    uploadType: string | null;
    ticketId: string | null;
    saveStatus: string | null;
    saveStatusChangedAt: string | null;
    page: string | null;
    slot: string | null;
    pageSize: string | null;
  };
  httpStatus: string;
  name: string | null;
}

/**
 * Get File By Reference No And Uid Request Params
 */
export interface GetFileByReferenceNoAndUidParams {
  uuid: string;
  referenceNo: string;
  uploadType?: string; // defaults to "report"
}

/**
 * Get File By Reference No And Uid Response
 */
export interface GetFileByReferenceNoAndUidResponse {
  message: string;
  data: {
    docName: string;
    docType: string;
    base64Data: string;
    fileBytes: string | null;
    uploadType: string;
  };
  httpStatus: string;
  name: string | null;
}

/**
 * Get File By Reg Abbreviation And Uid Request Params
 */
export interface GetFileByRegAbbreviationAndUidParams {
  uuid: string;
  regAbbreviation: string;
  uploadType: string; // e.g., "sign"
}

/**
 * Get File By Reg Abbreviation And Uid Response
 */
export interface GetFileByRegAbbreviationAndUidResponse {
  uuid: string;
  fileName: string;
  base64Data: string;
  message: string;
  httpStatus: string;
}

// ============================================================================
// Misc Report Service
// ============================================================================

class MiscReportService {
  private apiService: AxiosInstance;

  constructor() {
    console.log('[MiscReportService] Initializing misc report service');
    this.apiService = axios.create({
      timeout: 60000, // Longer timeout for report generation
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MiscReportService] Misc report service initialized');
  }

  /**
   * Generate Misc Report
   * Generates a PDF report for a miscellaneous case
   */
  async generateReport(request: GenerateMiscReportRequest): Promise<GenerateMiscReportResponse> {
    console.log('[MiscReportService] Generating misc report:', request);
    
    const route = miscReportRoutes.Generate_Misc_Report;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscReportService] POST URL:', url);
    
    const response: AxiosResponse<GenerateMiscReportResponse> = await this.apiService.post(url, request);
    console.log('[MiscReportService] Generate report response:', response.data);
    return response.data;
  }

  /**
   * Get Report Data
   * Fetches all data needed for report generation
   */
  async getReportData(params: GetReportDataParams): Promise<GetReportDataResponse> {
    console.log('[MiscReportService] Getting report data:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('referenceNo', params.referenceNo);
    queryParams.append('insuranceClaimId', params.insuranceClaimId.toString());
    
    const route = miscReportRoutes.Get_Report_Data;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscReportService] Full URL:', fullUrl);
    
    const response: AxiosResponse<GetReportDataResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscReportService] Report data response:', response.data);
    return response.data;
  }

  /**
   * Download Report
   * Downloads a generated report file
   */
  async downloadReport(params: DownloadReportParams): Promise<Blob> {
    console.log('[MiscReportService] Downloading report:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('referenceNo', params.referenceNo);
    queryParams.append('reportId', params.reportId);
    
    const route = miscReportRoutes.Download_Report;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscReportService] Full URL:', fullUrl);
    
    const response: AxiosResponse<Blob> = await this.apiService.get(fullUrl, {
      responseType: 'blob',
    });
    console.log('[MiscReportService] Download report response received');
    return response.data;
  }

  /**
   * Get Report List
   * Fetches list of all generated reports for a case
   */
  async getReportList(params: GetReportListParams): Promise<GetReportListResponse> {
    console.log('[MiscReportService] Getting report list:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('referenceNo', params.referenceNo);
    queryParams.append('insuranceClaimId', params.insuranceClaimId.toString());
    
    const route = miscReportRoutes.Get_Report_List;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscReportService] Full URL:', fullUrl);
    
    const response: AxiosResponse<GetReportListResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscReportService] Report list response:', response.data);
    return response.data;
  }

  /**
   * Upload File
   * Uploads a file to the server
   */
  async uploadFile(params: UploadFileParams): Promise<UploadFileResponse> {
    console.log('[MiscReportService] Uploading file:', params);
    
    const formData = new FormData();
    formData.append('file', params.file);
    formData.append('referenceNo', params.referenceNo);
    formData.append('uploadType', params.uploadType);
    
    const route = miscReportRoutes.Upload_File;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscReportService] POST URL:', url);
    
    const response: AxiosResponse<UploadFileResponse> = await this.apiService.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('[MiscReportService] Upload file response:', response.data);
    return response.data;
  }

  /**
   * Final Document Submission
   * Submits final documents for a case
   */
  async finalDocumentSubmission(request: FinalDocumentSubmissionRequest): Promise<FinalDocumentSubmissionResponse> {
    console.log('[MiscReportService] Final document submission:', request);
    
    const route = miscReportRoutes.Final_Document_Submission;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscReportService] POST URL:', url);
    
    const response: AxiosResponse<FinalDocumentSubmissionResponse> = await this.apiService.post(url, request);
    console.log('[MiscReportService] Final document submission response:', response.data);
    return response.data;
  }

  /**
   * Fetch Files From FileSystem
   * Fetches files from the file system
   */
  async fetchFilesFromFileSystem(params: FetchFilesFromFileSystemParams): Promise<FetchFilesFromFileSystemResponse> {
    console.log('[MiscReportService] Fetching files from file system:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('referenceNo', params.referenceNo);
    queryParams.append('type', params.type);
    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    
    const route = miscReportRoutes.Fetch_Files_From_FileSystem;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscReportService] Full URL:', fullUrl);
    
    const response: AxiosResponse<FetchFilesFromFileSystemResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscReportService] Fetch files from file system response:', response.data);
    return response.data;
  }

  /**
   * Find Registration Details
   * Fetches user and company registration details for billing purposes
   */
  async findRegistrationDetails(params: FindRegistrationDetailsParams): Promise<FindRegistrationDetailsResponse> {
    console.log('[MiscReportService] Finding registration details:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('userName', params.userName);
    queryParams.append('companyRegGenId', params.companyRegGenId);
    
    const route = miscReportRoutes.Find_Registration_Details;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscReportService] Full URL:', fullUrl);
    
    const response: AxiosResponse<FindRegistrationDetailsResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscReportService] Find registration details response:', response.data);
    return response.data;
  }

  /**
   * Save Cattle Report
   * Saves a cattle report file
   */
  async deleteReportFile(docUuid: string, referenceNo: string): Promise<any> {
  const params = new URLSearchParams({
    uuid: docUuid,
    referenceNo,
    uploadType: 'report',
  });
  const url = `${buildMainApiUrl('restore/deleteFileByReferenceNoAndUid')}?${params.toString()}`;
  const response = await this.apiService.post(url, {});
  return response.data;
}

async deleteAllReportFiles(referenceNo: string): Promise<any> {
  const url = `${buildMainApiUrl('restore/deleteAllReportsByReferenceNo')}?referenceNo=${encodeURIComponent(referenceNo)}`;
  const response = await this.apiService.post(url, {});
  return response.data;
}

async deleteCattleReport(cattleIntimationGenId: number, docName: string): Promise<any> {
  const params = new URLSearchParams({
    cattleIntimationGenId: String(cattleIntimationGenId),
    docName,
  });
  const url = `${buildMainApiUrl(miscReportRoutes.Delete_Cattle_Report)}?${params.toString()}`;
  const response = await this.apiService.post(url, {});
  return response.data;
}

async deleteAllCattleReports(cattleIntimationGenId: number): Promise<any> {
  const route = miscReportRoutes.Delete_All_Cattle_Reports;
  const url = `${buildMainApiUrl(route)}?cattleIntimationGenId=${cattleIntimationGenId}`;
  const response = await this.apiService.post(url, {});
  return response.data;
}

async saveCattleReport(request: SaveCattleReportRequest): Promise<SaveCattleReportResponse> {
    console.log('[MiscReportService] Saving cattle report:', request);
    
    const formData = new FormData();
    formData.append('file', request.file);
    formData.append('cattleIntimationGenId', request.cattleIntimationGenId.toString());
    formData.append('docName', request.docName);
    
    const route = miscReportRoutes.Save_Cattle_Report;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscReportService] POST URL:', url);
    
    const response: AxiosResponse<SaveCattleReportResponse> = await this.apiService.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('[MiscReportService] Save cattle report response:', response.data);
    return response.data;
  }

  /**
   * Get File By Reference No And Uid
   * Fetches a file by reference number and UID
   */
  async getFileByReferenceNoAndUid(params: GetFileByReferenceNoAndUidParams): Promise<GetFileByReferenceNoAndUidResponse> {
    console.log('[MiscReportService] Getting file by reference no and uid:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('uuid', params.uuid);
    queryParams.append('referenceNo', params.referenceNo);
    queryParams.append('uploadType', params.uploadType || 'report'); // Default to "report"
    
    const route = miscReportRoutes.Get_File_By_Reference_No_And_Uid;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscReportService] Full URL:', fullUrl);
    console.log('[MiscReportService] Upload Type:', params.uploadType || 'report (default)');
    
    const response: AxiosResponse<GetFileByReferenceNoAndUidResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscReportService] Get file by reference no and uid response:', response.data);
    console.log('[MiscReportService] - Message:', response.data.message);
    console.log('[MiscReportService] - HTTP Status:', response.data.httpStatus);
    console.log('[MiscReportService] - Doc Name:', response.data.data.docName);
    console.log('[MiscReportService] - Doc Type:', response.data.data.docType);
    console.log('[MiscReportService] - Base64 Data length:', response.data.data.base64Data?.length || 0);
    return response.data;
  }

  /**
   * Get File By Reg Abbreviation And Uid
   * Fetches a file by registration abbreviation and UID
   */
  async getFileByRegAbbreviationAndUid(params: GetFileByRegAbbreviationAndUidParams): Promise<GetFileByRegAbbreviationAndUidResponse> {
    console.log('[MiscReportService] Getting file by reg abbreviation and uid:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('uuid', params.uuid);
    queryParams.append('regAbbreviation', params.regAbbreviation);
    queryParams.append('uploadType', params.uploadType);
    
    const route = miscReportRoutes.Get_File_By_Reg_Abbreviation_And_Uid;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscReportService] Full URL:', fullUrl);
    console.log('[MiscReportService] Upload Type:', params.uploadType);
    
    const response: AxiosResponse<GetFileByRegAbbreviationAndUidResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscReportService] Get file by reg abbreviation and uid response:', response.data);
    console.log('[MiscReportService] - Message:', response.data.message);
    console.log('[MiscReportService] - HTTP Status:', response.data.httpStatus);
    console.log('[MiscReportService] - File Name:', response.data.fileName);
    console.log('[MiscReportService] - Base64 Data length:', response.data.base64Data?.length || 0);
    return response.data;
  }
}

export const miscReportService = new MiscReportService();
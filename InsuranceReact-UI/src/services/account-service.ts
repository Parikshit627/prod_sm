import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../api-constants';
import { accountRoutes } from '../api-constants/routes/accountRoutes';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

export interface AccountDashboardParams {
  companyGenId: string;
}

export interface ReceiverInfo {
  insurerName: string;
  officeCode: string;
  officeName: string;
  gstn: string;
  stateCode: string;
  state: string;
  pan?: string;
  gst?: string;
  address?: string;
  id?: number;
}

export interface ConsignerInfo {
  contact: string;
  [key: string]: any;
}

export interface InvoiceData {
  invoiceNo: string;
  date: string;
  letterType: string;
  referenceNumber: string;
  subjectMatter: string;
  receiver: ReceiverInfo;
  subtotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalValue: number;
  roundoff: number;
  consigner: ConsignerInfo;
  [key: string]: any;
}

export interface AccountDashboardResponse {
  httpStatus: string;
  data: InvoiceData[];
  message: string;
}

// ============================================================================
// Company Registration Interfaces
// ============================================================================

export interface GetCompanyRegistrationParams {
  companyRegGenId: string;
}

export interface CompanyRegistrationData {
  userName: string | null;
  fullName: string;
  password: string | null;
  gender: string | null;
  emailId: string;
  phoneNo: number;
  professionalType: string | null;
  companyType: string;
  registrationBy: string | null;
  pic: string | null;
  panNumber: string;
  aadharNumber: number;
  aadharDoc: string | null;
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
  companyRegGenId: string | null;
  updateFor: string | null;
  logoUUID: string;
  logoName: string;
  signName: string | null;
  signUUID: string | null;
  service: string[];
  branchIdList: any | null;
  locked: any | null;
  regCode: string;
  regAbbreviation: string;
}

export interface GetCompanyRegistrationResponse {
  message: string;
  data: CompanyRegistrationData;
  httpStatus: string;
  name: string | null;
  login: boolean;
}

// ============================================================================
// Company Logo Interfaces
// ============================================================================

export interface GetCompanyLogoParams {
  uuid: string;
  regAbbreviation: string;
  uploadType: string;
}

export interface GetCompanyLogoResponse {
  fileName: string;
  httpStatus: string;
  message: string;
  uuid: string;
  base64Data: string;
}

// ============================================================================
// Account Service
// ============================================================================

class AccountService {
  private apiService: AxiosInstance;

  constructor() {
    console.log('[AccountService] Initializing account service');
    this.apiService = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[AccountService] Account service initialized');
  }

  /**
   * Get Account Dashboard Details
   * Fetches account dashboard details (invoices) for a specific company generation ID
   */
  async getAccountDashboardDetails(params: AccountDashboardParams): Promise<AccountDashboardResponse> {
    console.log('[AccountService] Getting account dashboard details:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('companyGenId', params.companyGenId);
    
    const route = accountRoutes.ACCOUNT_DASHBOARD_DETAILS;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[AccountService] Full URL:', fullUrl);
    
    const response: AxiosResponse<AccountDashboardResponse> = await this.apiService.get(fullUrl);
    console.log('[AccountService] Account dashboard response:', response.data);
    return response.data;
  }

  /**
   * Get Company Registration by Company Reg Gen ID
   * Fetches company registration details by company registration generation ID
   * @param params - Object containing companyRegGenId
   * @returns Promise with company registration details
   */
  async getCompanyRegistration(params: GetCompanyRegistrationParams): Promise<GetCompanyRegistrationResponse> {
    console.log('[AccountService] Getting company registration details:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('companyRegGenId', params.companyRegGenId);
    
    const route = accountRoutes.GET_COMPANY_REGISTRATION;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[AccountService] Full URL:', fullUrl);
    console.log('[AccountService] Fetching company registration for:', params.companyRegGenId);
    
    const response: AxiosResponse<GetCompanyRegistrationResponse> = await this.apiService.get(fullUrl);
    console.log('[AccountService] Company registration response:', response.data);
    console.log('[AccountService] Company Name:', response.data.data?.fullName);
    console.log('[AccountService] Company Email:', response.data.data?.emailId);
    console.log('[AccountService] Company Reg Code:', response.data.data?.regCode);
    return response.data;
  }

  /**
   * Get Company Logo by Registration Abbreviation and UUID
   * Fetches company logo image in base64 format
   * @param params - Object containing uuid, regAbbreviation, and uploadType
   * @returns Promise with company logo in base64 format
   */
  async getCompanyLogo(params: GetCompanyLogoParams): Promise<GetCompanyLogoResponse> {
    console.log('[AccountService] Getting company logo:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('uuid', params.uuid);
    queryParams.append('regAbbreviation', params.regAbbreviation);
    queryParams.append('uploadType', params.uploadType);
    
    const route = accountRoutes.GET_COMPANY_LOGO;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[AccountService] Full URL:', fullUrl);
    console.log('[AccountService] Fetching company logo with parameters:');
    console.log('  - UUID:', params.uuid);
    console.log('  - Reg Abbreviation:', params.regAbbreviation);
    console.log('  - Upload Type:', params.uploadType);
    
    const response: AxiosResponse<GetCompanyLogoResponse> = await this.apiService.get(fullUrl);
    console.log('[AccountService] Company logo response:', response.data);
    console.log('[AccountService] Logo file name:', response.data.fileName);
    console.log('[AccountService] Logo base64 length:', response.data.base64Data?.length || 0);
    return response.data;
  }
}

export const accountService = new AccountService();
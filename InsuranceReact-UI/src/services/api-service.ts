/**
 * API Service
 * Service layer for making API calls using axios
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl, DASHBOARD_ROUTES, REGISTRATION_ROUTES, forgotPasswordRoutes, INTIMATION_ROUTES } from '../api-constants';

/**
 * Dashboard API Request/Response Types
 */

// Get All Dashboard Data By Search
export interface GetAllDashboardDataBySearchParams {
  userSurveyorLoginId: string;
  companyRegGenId: string;
  roleId: string;
  branchId: string;
  searchText: string;
}

export interface DashboardDataItem {
  sNo: number;
  creatingDate: string;
  referenceNo: string;
  department: string;
  insurerAbbreviation: string;
  deputingOfficeName: string;
  policyNo: string;
  tat: string;
  asset: string;
  dateOfloss: string;
  insuredName: string;
  surveyLocationName: string;
  branch: string;
  createdBy: string;
  assignTo: string;
  status: string;
  actions: string;
  insuranceClaimId: string;
  currentStatus: number;
}

export interface DashboardDataResponse {
  data: DashboardDataItem[];
}

// Dashboard Details
export interface DashboardDetailsParams {
  userSurveyorLoginId: string;
  companyRegGenId: string;
  roleId: string;
  dashboardRange: string;
  dashboardType: string;
  branchId: string;
}

// Dashboard Count Data
export interface DashboardCountDataParams {
  userLoginId: string;
  companyRegGenId: string;
  roleId: string;
  branchId: string;
}

export interface DashboardCountDataResponse {
  data: {
    all_count: number;
    pending_count: number;
    closed_count: number;
    cancelled_count: number;
  };
  message: string;
  httpStatus: string;
}

// Get Branch Details
export interface GetBranchDetailsParams {
  companyGenId: string;
  branchName?: string;
}

export interface BranchDetail {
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

export interface GetBranchDetailsResponse {
  httpStatus: string;
  data: BranchDetail[];
}

// Today Dashboard Data
export interface TodayDashboardDataParams {
  userSurveyorLoginId: string;
  companyRegGenId: string;
  roleId: string;
  dashboardRange: string;
  branchId: string;
}

/**
 * Registration API Request/Response Types
 */

// Login User
export interface LoginUserParams {
  userName: string;
  userPassword: string;
  rememberMe: boolean;
}

export interface LoginUserData {
  userName: string;
  fullName: string;
  logouuid: string;
  signUUID?: string;
  signName?: string;
  companyGenId: string;
  usedCredit: string;
  assignedCredit: string;
  service: string;
  regCode: string;
  regAbbreviation: string;
  roleId: string;
}

export interface LoginUserResponse {
  httpStatus: string;
  data: LoginUserData;
}

// Email Duplicacy Check
export interface EmailDuplicacyCheckParams {
  emailId: string;
}

export interface EmailDuplicacyCheckResponse {
  message: string; // "Data found" | "Data not found"
}

// Phone Duplicacy Check
export interface PhoneDuplicacyCheckParams {
  phoneNo: string;
}

export interface PhoneDuplicacyCheckResponse {
  message: string; // "Data found" | "Data not found"
}

/**
 * Forgot Password API Request/Response Types
 */

// Reset Password - Verification
export interface ResetPasswordVerifyParams {
  userName: string;
  phoneNo: number;
  panNumber: string;
  userType: string;
}

export interface ResetPasswordVerifyResponse {
  message: string; // "User verified successfully. Proceed to set new password."
}

// Reset Password - Password Reset
export interface ResetPasswordParams {
  userName: string;
  phoneNo: number;
  panNumber: string;
  userType: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  httpStatus: number;
  message: string; // \"Password updated successfully for registered user.\"
}

/**
 * Company Registration API Request/Response Types
 */

// Abbreviation Duplicacy Check
export interface AbbreviationDuplicacyCheckParams {
  abbrevation: string;
}

export interface AbbreviationDuplicacyCheckResponse {
  httpStatus: 'OK' | 'CONFLICT';
}

// Get All Services
export interface Service {
  serviceId: string;
  serviceName: string;
}

export interface GetAllServicesResponse {
  httpStatus: 'OK' | 'NO_CONTENT';
  data: {
    service: Service[];
  };
}

// Company Registration Form Save
export interface CompanyRegistrationFormData {
  fullName: string;
  regAbbreviation: string;
  password: string;
  panNumber: string;
  licenseNumber: string;
  licenseValidity: string;
  emailId: string;
  phoneNo: string;
  bankName: string;
  companyType: string;
  ifscCode: string;
  accountNumber: string;
  state: string;
  district: string;
  pinCode: string;
  landMark: string;
  location: string;
  gstNumber: string;
  service: string;
  logoUUID: string;
  logoName: string;
}

export interface CompanyRegistrationResponse {
  httpStatus: 'OK';
  data: {
    companyRegGenId: string;
    regCode: string;
  };
}

// File Upload (Logo)
export interface FileUploadResponse {
  uuid: string;
  docName: string;
}

/**
 * Intimation/Basic Details API Request/Response Types
 */

// Duplicate Check DOL & Vehicle No
export interface DuplicateCheckDOLVehicleParams {
  vehicleNo: string;
  dol: string; // YYYY-MM-DD
}

export interface DuplicateCheckDOLVehicleResponse {
  httpStatus: 'OK' | 'CONFLICT';
  message: string;
}

// Insurer Details
export interface InsurerSearchParams {
  abbreviation: string;
}

export interface InsurerDetails {
  abbreviation: string;
  insurer: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface InsurerSearchResponse {
  httpStatus: 'OK';
  data: InsurerDetails[];
}

// Office Details
export interface OfficeSearchParams {
  officeCode: string;
}

export interface OfficeDetails {
  office_code: string;
  office_name: string;
  address: string;
}

export interface OfficeSearchResponse {
  httpStatus: 'OK';
  data: OfficeDetails[];
}

// Workshop Details
export interface WorkshopSearchParams {
  workShopName: string;
}

export interface WorkshopDetails {
  workshop_name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phnNo: string;
  email: string;
}

export interface WorkshopSearchResponse {
  httpStatus: 'OK';
  data: WorkshopDetails[];
}

// User List by Branch
export interface UserListParams {
  branchId: string;
  companyGenId: string;
  professionalType: string;
}

export interface UserDetails {
  regId: number;  // Changed from string to number
  fullName: string;
  professionalType: string;
  emailId: string;
}

export interface UserListResponse {
  message: string;
  httpStatus: 'OK' | 'NO_CONTENT';
  data: UserDetails[];
  name: string | null;
  login: boolean;
}

// Save Basic Details
export interface BasicDetailsFormData {
  surveyType: string;
  selfSurvey: boolean;
  dateOfIntimation: string;
  dateOfloss: string;
  timeOfloss: string;
  addharNo: string;
  gstNo: string;
  bankName: string;
  accountNo: string;
  ifscCode: string;
  panNo: string;
  department: string;
  insurerAbbreviation: string;
  insurerName: string;
  deputingOfficeCode: string;
  deputingOfficeName: string;
  deputingOfficeAddress: string;
  underwritingOfficeCode: string;
  underwritingOfficeName: string;
  underwritingOfficeAddress: string;
  asset: string;
  address: string;
  claimNo: string;
  policyNo: string;
  policyStartDate: string;
  policyEndDate: string;
  insuredName: string;
  insuredAddress: string;
  insuredMobile: string;
  insuredEmail: string;
  surveyLocationName: string;
  surveyLocationAddress: string;
  surveyLocationMobile: string;
  surveyLocationEmail: string;
  branch: string;
  branchId: string;
  surveyor: string;
  surveyorRegId: string;
  surveyorEmail: string;
  assistantEmail: string;
  officer: string;
  officerRegId: string;
  estimateAmount: string;
  provisionAmount: string;
  createdBy: string;
  companyGenId: string;
}

export interface BasicDetailsSaveResponse {
  httpStatus: 'OK';
  message: string;
}

// Check Duplicate Claim Number
export interface DuplicateClaimNoParams {
  claimNo: string;
}

export interface DuplicateClaimNoResponse {
  httpStatus: 'OK' | 'CONFLICT';
  message: string;
}

// Get Basic Details
export interface LinkGeneratedHistoryItem {
  linkGeneratedHistoryId: number;
  insuranceClaimId: number;
  link: string;
  linkName: string;
  createdDate: string;
  createdBy: string;
  companyGenId: string;
  linkExpired: boolean;
  regCode: string | null;
}

export interface BasicDetailsData {
  insuranceClaimId: number;
  referenceNo: string;
  surveyType: string;
  dateOfIntimation: string;
  dateOfloss: string;
  timeOfloss: string;
  assesment: string | null;
  addharNo: number;
  gstNo: string;
  bankName: string;
  accountNo: number;
  ifscCode: string;
  panNo: string;
  department: string;
  insurerAbbreviation: string;
  insurerName: string;
  deputingOfficeCode: string;
  deputingOfficeName: string;
  deputingOfficeAddress: string;
  underwritingOfficeCode: string;
  surveyorEmail: string;
  underwritingOfficeName: string;
  underwritingOfficeAddress: string;
  asset: string;
  address: string;
  claimNo: string;
  policyNo: string;
  policyStartDate: string;
  policyEndDate: string;
  insuredName: string;
  insuredAddress: string;
  insuredMobile: number;
  insuredEmail: string;
  surveyLocationName: string;
  surveyLocationAddress: string;
  surveyLocationMobile: number;
  surveyLocationEmail: string;
  branch: string;
  surveyor: string;
  officer: string;
  estimateAmount: number;
  provisionAmount: number;
  createdBy: string;
  companyGenId: string;
  createdDate: string;
  currentStatus: number;
  linkGeneratedHistory: LinkGeneratedHistoryItem[];
  vehicleType: string | null;
  type: string | null;
  insured: string | null;
  updateDate: string | null;
  metalDep: string | null;
  branchId: number;
  surveyorRegId: number;
  officerRegId: number;
  regCode: string | null;
  selfSurvey: boolean;
  assistantEmail: string;
  assignTo: string;
  remarks: string | null;
  linkGenerated: boolean;
  docSubmitted: boolean;
  aiPhotoMark: string | null;
  status: string;
}

export interface GetBasicDetailsResponse {
  message: string;
  data: BasicDetailsData;
  httpStatus: 'OK' | 'NO_CONTENT';
  name: string | null;
}

/**
 * API Service Class
 */
class ApiService {
  private axiosInstance: AxiosInstance;

  constructor() {
    console.log('[ApiService] Initializing API service');
    
    this.axiosInstance = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
    console.log('[ApiService] API service initialized');
  }

  /**
   * Setup axios interceptors for request/response logging
   */
  private setupInterceptors() {
    console.log('[ApiService] Setting up interceptors');

    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      (config) => {
        console.log('[ApiService] Request:', {
          method: config.method?.toUpperCase(),
          url: config.url,
          params: config.params,
          data: config.data,
        });
        return config;
      },
      (error) => {
        console.error('[ApiService] Request error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => {
        console.log('[ApiService] Response:', {
          status: response.status,
          statusText: response.statusText,
          data: response.data,
        });
        return response;
      },
      (error) => {
        console.error('[ApiService] Response error:', {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Build query string from params object
   * Note: Does not encode @ symbol to maintain compatibility with backend
   */
  private buildQueryString(params: Record<string, any>): string {
    console.log('[ApiService] Building query string from params:', params);
    
    const queryString = Object.entries(params)
      .filter(([_, value]) => value !== undefined && value !== null)
      .map(([key, value]) => {
        // Don't encode @ symbol, just encode other special characters
        const encodedValue = String(value).replace(/ /g, '%20');
        return `${key}=${encodedValue}`;
      })
      .join('&');
    
    console.log('[ApiService] Generated query string:', queryString);
    
    return queryString;
  }

  /**
   * API: Get All Dashboard Data By Search
   */
  async getAllDashboardDataBySearch(
    params: GetAllDashboardDataBySearchParams
  ): Promise<DashboardDataResponse> {
    console.log('[ApiService] getAllDashboardDataBySearch called with params:', params);
    
    const route = DASHBOARD_ROUTES.getAllDashboardDataBySearch;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<DashboardDataResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] getAllDashboardDataBySearch success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] getAllDashboardDataBySearch failed:', error);
      throw error;
    }
  }

  /**
   * API: Dashboard Details
   */
  async Dashboard_Details(
    params: DashboardDetailsParams
  ): Promise<DashboardDataResponse> {
    console.log('[ApiService] Dashboard_Details called with params:', params);
    
    const route = DASHBOARD_ROUTES.Dashboard_Details;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<DashboardDataResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Dashboard_Details success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Dashboard_Details failed:', error);
      throw error;
    }
  }

  /**
   * API: Dashboard Count Data
   */
  async Dasboard_Count_Data(
    params: DashboardCountDataParams
  ): Promise<DashboardCountDataResponse> {
    console.log('[ApiService] Dasboard_Count_Data called with params:', params);
    
    const route = DASHBOARD_ROUTES.Dasboard_Count_Data;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<DashboardCountDataResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Dasboard_Count_Data success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Dasboard_Count_Data failed:', error);
      throw error;
    }
  }

  /**
   * API: Get Branch Details
   */
  async Get_Branch_Details(
    params: GetBranchDetailsParams
  ): Promise<GetBranchDetailsResponse> {
    console.log('[ApiService] Get_Branch_Details called with params:', params);
    
    const route = DASHBOARD_ROUTES.Get_Branch_Details;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<GetBranchDetailsResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Get_Branch_Details success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Get_Branch_Details failed:', error);
      throw error;
    }
  }

  /**
   * API: Today Dashboard Data
   */
  async ToadyDashboardData(
    params: TodayDashboardDataParams
  ): Promise<DashboardDataResponse> {
    console.log('[ApiService] ToadyDashboardData called with params:', params);
    
    const route = DASHBOARD_ROUTES.ToadyDashboardData;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<DashboardDataResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] ToadyDashboardData success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] ToadyDashboardData failed:', error);
      throw error;
    }
  }

  /**
   * API: Login User
   */
  async Login_User(
    params: LoginUserParams
  ): Promise<LoginUserResponse> {
    console.log('[ApiService] Login_User called with params:', params);
    
    const route = REGISTRATION_ROUTES.Login_User;
    const url = buildMainApiUrl(route);
    
    console.log('[ApiService] Full URL:', url);
    console.log('[ApiService] Request body:', params);
    
    try {
      const response: AxiosResponse<LoginUserResponse> = await this.axiosInstance.post(url, params);
      console.log('[ApiService] Login_User success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Login_User failed:', error);
      throw error;
    }
  }

  /**
   * API: Email Duplicacy Check
   */
  async Email_duplicacy_Check(
    params: EmailDuplicacyCheckParams
  ): Promise<EmailDuplicacyCheckResponse> {
    console.log('[ApiService] Email_duplicacy_Check called with params:', params);
    
    const route = REGISTRATION_ROUTES.Email_duplicacy_Check;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<EmailDuplicacyCheckResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Email_duplicacy_Check success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Email_duplicacy_Check failed:', error);
      throw error;
    }
  }

  /**
   * API: Phone Duplicacy Check
   */
  async Phone_duplicacy_Check(
    params: PhoneDuplicacyCheckParams
  ): Promise<PhoneDuplicacyCheckResponse> {
    console.log('[ApiService] Phone_duplicacy_Check called with params:', params);
    
    const route = REGISTRATION_ROUTES.Phone_duplicacy_Check;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<PhoneDuplicacyCheckResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Phone_duplicacy_Check success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Phone_duplicacy_Check failed:', error);
      throw error;
    }
  }

  /**
   * API: Reset Password - Verification
   */
  async Reset_Password_Verify(
    params: ResetPasswordVerifyParams
  ): Promise<ResetPasswordVerifyResponse> {
    console.log('[ApiService] Reset_Password_Verify called with params:', params);
    
    const route = forgotPasswordRoutes.Reset_Password;
    const url = buildMainApiUrl(route);
    
    console.log('[ApiService] Full URL:', url);
    console.log('[ApiService] Request body:', params);
    
    try {
      const response: AxiosResponse<ResetPasswordVerifyResponse> = await this.axiosInstance.post(url, params);
      console.log('[ApiService] Reset_Password_Verify success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Reset_Password_Verify failed:', error);
      throw error;
    }
  }

  /**
   * API: Reset Password - Password Reset
   */
  async Reset_Password(
    params: ResetPasswordParams
  ): Promise<ResetPasswordResponse> {
    console.log('[ApiService] Reset_Password called with params:', params);
    
    const route = forgotPasswordRoutes.Reset_Password;
    const url = buildMainApiUrl(route);
    
    console.log('[ApiService] Full URL:', url);
    console.log('[ApiService] Request body:', params);
    
    try {
      const response: AxiosResponse<ResetPasswordResponse> = await this.axiosInstance.post(url, params);
      console.log('[ApiService] Reset_Password success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Reset_Password failed:', error);
      throw error;
    }
  }

  /**
   * API: Abbreviation Duplicacy Check
   */
  async Abbrevation_duplicacy_Check(
    params: AbbreviationDuplicacyCheckParams
  ): Promise<AbbreviationDuplicacyCheckResponse> {
    console.log('[ApiService] Abbrevation_duplicacy_Check called with params:', params);
    
    const route = REGISTRATION_ROUTES.Abbrevation_duplicacy_Check;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<AbbreviationDuplicacyCheckResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Abbrevation_duplicacy_Check success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Abbrevation_duplicacy_Check failed:', error);
      throw error;
    }
  }

  /**
   * API: Get All Services
   */
  async Get_All_Services(): Promise<GetAllServicesResponse> {
    console.log('[ApiService] Get_All_Services called');
    
    const route = REGISTRATION_ROUTES.Get_All_Services;
    const url = buildMainApiUrl(route);
    
    console.log('[ApiService] Full URL:', url);
    
    try {
      const response: AxiosResponse<GetAllServicesResponse> = await this.axiosInstance.get(url);
      console.log('[ApiService] Get_All_Services success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Get_All_Services failed:', error);
      throw error;
    }
  }

  /**
   * API: Company Registration Form Save
   */
  async Company_Regestration_Form_Save(
    params: CompanyRegistrationFormData
  ): Promise<CompanyRegistrationResponse> {
    console.log('[ApiService] Company_Regestration_Form_Save called with params:', params);
    
    const route = REGISTRATION_ROUTES.Company_Regestration_Form_Save;
    const url = buildMainApiUrl(route);
    
    console.log('[ApiService] Full URL:', url);
    console.log('[ApiService] Request body:', params);
    
    try {
      const response: AxiosResponse<CompanyRegistrationResponse> = await this.axiosInstance.post(url, params);
      console.log('[ApiService] Company_Regestration_Form_Save success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Company_Regestration_Form_Save failed:', error);
      throw error;
    }
  }

  /**
   * API: Save File System Data - Logo Upload
   * Note: This uses FormData for file upload
   */
  async Save_File_Syste_Data_RegAbbreviation(
    formData: FormData
  ): Promise<FileUploadResponse> {
    console.log('[ApiService] Save_File_Syste_Data_RegAbbreviation called');
    
    const route = REGISTRATION_ROUTES.Save_File_Syste_Data_RegAbbreviation;
    // Note: This uses the file system API base URL
    const url = buildMainApiUrl(route);
    
    console.log('[ApiService] Full URL:', url);
    console.log('[ApiService] Uploading file with FormData');
    
    try {
      const response: AxiosResponse<FileUploadResponse> = await this.axiosInstance.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('[ApiService] Save_File_Syste_Data_RegAbbreviation success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Save_File_Syste_Data_RegAbbreviation failed:', error);
      throw error;
    }
  }

  /**
   * API: Check duplicate DOL and Vehicle Number
   * GET /defineDataIntimation/checkDuplicateDOLAndVehicleNo
   */
  async Duplicate_Check_DOL_VehicleNo(params: DuplicateCheckDOLVehicleParams): Promise<DuplicateCheckDOLVehicleResponse> {
    console.log('[ApiService] Duplicate_Check_DOL_VehicleNo called with params:', params);
    const route = INTIMATION_ROUTES.Duplicate_Check_DOL_VehicleNo;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<DuplicateCheckDOLVehicleResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Duplicate_Check_DOL_VehicleNo response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Duplicate_Check_DOL_VehicleNo failed:', error);
      throw error;
    }
  }

  /**
   * API: Get insurer details by abbreviation
   * GET /defineDataIntimation/getInsurerAllDetails
   */
  async Basic_Abbreviation(params: InsurerSearchParams): Promise<InsurerSearchResponse> {
    console.log('[ApiService] Basic_Abbreviation called with params:', params);
    const route = INTIMATION_ROUTES.Basic_Abbreviation;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<InsurerSearchResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Basic_Abbreviation response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Basic_Abbreviation failed:', error);
      throw error;
    }
  }

  /**
   * API: Get all claim processing offices
   * GET /defineDataIntimation/getAllClaimProcessingOffice
   */
  async Basic_Office_Code(params: OfficeSearchParams): Promise<OfficeSearchResponse> {
    console.log('[ApiService] Basic_Office_Code called with params:', params);
    const route = INTIMATION_ROUTES.Basic_Office_Code;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<OfficeSearchResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Basic_Office_Code response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Basic_Office_Code failed:', error);
      throw error;
    }
  }

  /**
   * API: Get all underwriting offices
   * GET /defineDataIntimation/getAllUnderWritingOffice
   */
  async Basic_Underwritting_Office_Code(params: OfficeSearchParams): Promise<OfficeSearchResponse> {
    console.log('[ApiService] Basic_Underwritting_Office_Code called with params:', params);
    const route = INTIMATION_ROUTES.Basic_Underwritting_Office_Code;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<OfficeSearchResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Basic_Underwritting_Office_Code response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Basic_Underwritting_Office_Code failed:', error);
      throw error;
    }
  }

  /**
   * API: Get all workshop details
   * GET /defineDataIntimation/getAllWorkshopDetails
   */
  async Workshop_Details(params: WorkshopSearchParams): Promise<WorkshopSearchResponse> {
    console.log('[ApiService] Workshop_Details called with params:', params);
    const route = INTIMATION_ROUTES.Workshop_Details;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<WorkshopSearchResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Workshop_Details response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Workshop_Details failed:', error);
      throw error;
    }
  }

  /**
   * API: Get user list by branch
   * GET /registration/getUserByBranch
   */
  async Get_Add_User_List(params: UserListParams): Promise<UserListResponse> {
    console.log('[ApiService] Get_Add_User_List called with params:', params);
    const route = INTIMATION_ROUTES.Get_Add_User_List;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<UserListResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Get_Add_User_List response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Get_Add_User_List failed:', error);
      throw error;
    }
  }

  /**
   * API: Save basic details
   * POST /userSurveyor/saveBasicDetails
   */
  async Basic_save_Details(data: BasicDetailsFormData): Promise<BasicDetailsSaveResponse> {
    console.log('[ApiService] Basic_save_Details called with data:', data);
    const route = INTIMATION_ROUTES.Basic_save_Details;
    const url = buildMainApiUrl(route);
    
    console.log('[ApiService] Full URL:', url);
    console.log('[ApiService] Request body:', data);
    
    try {
      const response: AxiosResponse<BasicDetailsSaveResponse> = await this.axiosInstance.post(url, data);
      console.log('[ApiService] Basic_save_Details response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Basic_save_Details failed:', error);
      throw error;
    }
  }

  /**
   * API: Check duplicate claim number
   * GET /userSurveyor/checkDuplicateBasicDetailsByClaimNo
   */
  async checkDuplicateBasicDetails(params: DuplicateClaimNoParams): Promise<DuplicateClaimNoResponse> {
    console.log('[ApiService] checkDuplicateBasicDetails called with params:', params);
    const route = INTIMATION_ROUTES.checkDuplicateBasicDetails;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<DuplicateClaimNoResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] checkDuplicateBasicDetails response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] checkDuplicateBasicDetails failed:', error);
      throw error;
    }
  }

  /**
   * API: Get basic details of a claim
   * GET /userSurveyor/getBasicDetails
   */
  async Get_Basic_Details(params: { insuranceClaimId: string; companyRegGenId: string }): Promise<GetBasicDetailsResponse> {
    console.log('[ApiService] Get_Basic_Details called with params:', params);
    const route = INTIMATION_ROUTES.Get_Basic_Details;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[ApiService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<GetBasicDetailsResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ApiService] Get_Basic_Details response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Get_Basic_Details failed:', error);
      throw error;
    }
  }

  /**
   * API: Update basic details of a claim
   * POST /userSurveyor/updateBasicDetails
   */
  async Update_Basic_Details(payload: any): Promise<any> {
    console.log('[ApiService] Update_Basic_Details called with payload:', payload);
    const route = INTIMATION_ROUTES.Update_Basic_Details;
    const url = buildMainApiUrl(route);
    
    console.log('[ApiService] Full URL:', url);
    
    try {
      const response: AxiosResponse<any> = await this.axiosInstance.post(url, payload);
      console.log('[ApiService] Update_Basic_Details response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[ApiService] Update_Basic_Details failed:', error);
      throw error;
    }
  }

  // ============================================
  // HELPER METHODS FOR MASTER DATA PAGE
  // ============================================

  /**
   * Helper: Get Insurer Details
   * Wrapper for Basic_Abbreviation API
   */
  async getInsurerDetails(abbreviation: string) {
    console.log('[ApiService] getInsurerDetails called with abbreviation:', abbreviation);
    return this.Basic_Abbreviation({ abbreviation });
  }

  /**
   * Helper: Get Workshop Details
   * Wrapper for Workshop_Details API
   */
  async getWorkshopDetails(workShopName: string) {
    console.log('[ApiService] getWorkshopDetails called with workShopName:', workShopName);
    return this.Workshop_Details({ workShopName });
  }

  /**
   * Helper: Get Claim Processing Office Details
   * Wrapper for Basic_Office_Code API
   */
  async getClaimProcessingOfficeDetails(officeCode: string) {
    console.log('[ApiService] getClaimProcessingOfficeDetails called with officeCode:', officeCode);
    return this.Basic_Office_Code({ officeCode });
  }

  /**
   * Helper: Get Underwriting Office Details
   * Wrapper for Basic_Underwritting_Office_Code API
   */
  async getUnderwritingOfficeDetails(officeCode: string) {
    console.log('[ApiService] getUnderwritingOfficeDetails called with officeCode:', officeCode);
    return this.Basic_Underwritting_Office_Code({ officeCode });
  }

  /**
   * Helper: Get Branch Details
   * Wrapper for Get_Branch_Details API
   */
  async getBranchDetails(companyGenId: string, branchName: string = '') {
    console.log('[ApiService] getBranchDetails called with companyGenId:', companyGenId, 'branchName:', branchName);
    return this.Get_Branch_Details({ companyGenId, branchName });
  }
}

// Export singleton instance
export const apiService = new ApiService();

// Also export as default for convenience
export default apiService;

console.log('[ApiService] API service exported');
/**
 * User Settings Service
 * Service layer for user settings and profile update API calls
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl, USER_SETTINGS_ROUTES, REGISTRATION_ROUTES } from '../api-constants';

/**
 * User Settings API Request/Response Types
 */

// ============================================
// GET REGISTRATION DETAILS
// ============================================

/**
 * Get Registration Details Request Parameters
 */
export interface GetRegistrationDetailsRequest {
  userName: string;
  companyRegGenId: string;
}

/**
 * Company Registered Data Structure
 */
export interface CompanyRegisteredData {
  updateCount: number; // Used to determine if data is editable (0-4 edits allowed)
  fullName: string;
  panNumber: string;
  licenseNumber: string;
  licenseValidity: string;
  phoneNo: string;
  emailId: string;
  bankName: string;
  ifscCode: string;
  accountNumber: string;
  gstNumber: string;
  state: string;
  district: string;
  pinCode: string;
  landMark: string;
  location: string;
}

/**
 * Individual Registered Data Structure
 */
export interface RegisteredData {
  updateCount: number;
  fullName: string;
  panNumber: string;
  aadharNumber?: string;
  licenseNumber: string;
  licenseValidity: string;
  phoneNo: string;
  emailId: string;
  bankName: string;
  ifscCode: string;
  accountNumber: string;
  gstNumber: string;
  state: string;
  district: string;
  pinCode: string;
  landMark: string;
  location: string;
}

/**
 * Get Registration Details Response Data
 */
export interface GetRegistrationDetailsResponseData {
  companyRegistered?: CompanyRegisteredData;
  registered?: RegisteredData;
}

/**
 * Get Registration Details Response
 */
export interface GetRegistrationDetailsResponse {
  httpStatus: string;
  data: GetRegistrationDetailsResponseData;
}

// ============================================
// UPDATE REGISTRATION DETAILS
// ============================================

/**
 * Update Registration Details Request Parameters
 */
export interface UpdateRegistrationDetailsRequest {
  fullName: string;
  phoneNo: string;
  emailId: string;
  panNumber: string;
  aadharNumber?: string; // Optional/Specific to user type
  licenseNumber: string;
  licenseValidity: string; // Date string
  bankName: string;
  ifscCode: string;
  accountNumber: string;
  gstNumber: string;
  state: string;
  district: string;
  pinCode: string;
  landMark: string;
  location: string;
  companyRegGenId: string;
  userName: string;
  updateFor: string; // e.g., "Update Company Profile", "Update Your Profile"
}

/**
 * Update Registration Details Response
 */
export interface UpdateRegistrationDetailsResponse {
  status: string;
  message: string;
}

// ============================================
// SAVE ANOTHER REGISTRATION
// ============================================

/**
 * Save Another Registration Request Parameters
 */
export interface SaveAnotherRegistrationRequest {
  companyRegGenId: string;
  registrationBy: string;
  fullName: string;
  emailId: string;
  phoneNo: string;
  gender: string;
  password: string;
  confirmPassword: string;
  termsAccepted: boolean;
  professionalType: string; // e.g., 'Surveyor'
  panNumber: string;
  aadharNumber: string;
  state: string;
  district: string;
  pinCode: string;
  location: string;
  branchIdList: string[]; // Array of Branch IDs
  signUUID: string; // UUID of the uploaded signature/document
  signName: string;
  // Optional fields
  licenseNumber?: string;
  licenseValidity?: string;
  landMark?: string;
  ifscCode?: string;
  accountNumber?: string;
  bankName?: string;
  workinCity?: string;
}

/**
 * Save Another Registration Response
 */
export interface SaveAnotherRegistrationResponse {
  httpStatus: string;
  data: {
    userId: string;
    regCode: string;
  };
}

// ============================================
// GET VEHICLE DETAILS
// ============================================

/**
 * Vehicle Detail Structure
 */
export interface VehicleDetail {
  id: number | string;
  company: string;
  model: string;
  variant: string;
  fule: string; // Note: Field name typo 'fule' -> 'fuel'
  cubicCapacity: string;
  seatingCapacity: string;
  ladenWeight: string;
  unladenWeight: string;
}

/**
 * Get Vehicle Details Request Parameters
 */
export interface GetVehicleDetailsRequest {
  vehicleType: string; // e.g., 'Commercial', 'Private'
}

/**
 * Get Vehicle Details Response
 */
export interface GetVehicleDetailsResponse {
  httpStatus: string;
  data: VehicleDetail[];
}

// ============================================
// SAVE VEHICLE MASTER
// ============================================

/**
 * Save Vehicle Master Request Parameters
 */
export interface SaveVehicleMasterRequest {
  type: string; // 'Private Car', 'Commercial', 'Two-Wheeler', 'Other'
  company: string;
  model: string;
  variant: string;
  seatingCapacity: number;
  cubicCapacity: number;
  ladenWeight: number;
  unladenWeight: number;
  fule: string; // 'Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'
}

/**
 * Save Vehicle Master Response
 */
export interface SaveVehicleMasterResponse {
  httpStatus: string;
  message: string; // e.g., "Vehicle added successfully!"
}

// ============================================
// SERVICE CLASS
// ============================================

/**
 * User Settings Service Class
 * Handles all user settings and profile update API calls
 */
class UserSettingsService {
  private axiosInstance: AxiosInstance;

  constructor() {
    console.log('[UserSettingsService] Initializing UserSettingsService');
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
    console.log('[UserSettingsService] Building query string from params:', params);
    return Object.entries(params)
      .filter(([_, value]) => value !== undefined && value !== null)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');
  }

  /**
   * Get Registration Details
   * Fetches registration details for a user or company
   * Returns either companyRegistered or registered data based on user type
   * 
   * @param request - Request parameters (userName, companyRegGenId)
   * @returns Promise<GetRegistrationDetailsResponse>
   */
  async getRegistrationDetails(
    request: GetRegistrationDetailsRequest
  ): Promise<GetRegistrationDetailsResponse> {
    console.log('[UserSettingsService] getRegistrationDetails called with:', request);

    const route = USER_SETTINGS_ROUTES.Get_Registration_Details;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(request);
    const fullUrl = `${url}?${queryString}`;

    console.log('[UserSettingsService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<GetRegistrationDetailsResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[UserSettingsService] ✅ getRegistrationDetails response:', response.data);
      console.log('[UserSettingsService] Response data structure:', {
        hasCompanyRegistered: !!response.data.data.companyRegistered,
        hasRegistered: !!response.data.data.registered,
        companyUpdateCount: response.data.data.companyRegistered?.updateCount,
        registeredUpdateCount: response.data.data.registered?.updateCount,
      });
      return response.data;
    } catch (error) {
      console.error('[UserSettingsService] ❌ getRegistrationDetails error:', error);
      throw error;
    }
  }

  /**
   * Update Registration Details
   * Updates registration details for a user or company
   * Limited to 4 updates (updateCount 0-4) before data becomes locked
   * 
   * @param request - Complete update registration payload
   * @returns Promise<UpdateRegistrationDetailsResponse>
   */
  async updateRegistrationDetails(
    request: UpdateRegistrationDetailsRequest
  ): Promise<UpdateRegistrationDetailsResponse> {
    console.log('[UserSettingsService] updateRegistrationDetails called');
    console.log('[UserSettingsService] Request payload:', {
      userName: request.userName,
      companyRegGenId: request.companyRegGenId,
      updateFor: request.updateFor,
      fullName: request.fullName,
      emailId: request.emailId,
      phoneNo: request.phoneNo,
      // ... other key fields for logging
    });

    const route = USER_SETTINGS_ROUTES.Upadate_Registration_Details;
    const url = buildMainApiUrl(route);

    console.log('[UserSettingsService] Full URL:', url);
    console.log('[UserSettingsService] Full request body:', request);

    try {
      const response: AxiosResponse<UpdateRegistrationDetailsResponse> = await this.axiosInstance.post(url, request);
      console.log('[UserSettingsService] ✅ updateRegistrationDetails response:', response.data);
      console.log('[UserSettingsService] Update status:', response.data.status);
      console.log('[UserSettingsService] Update message:', response.data.message);
      return response.data;
    } catch (error) {
      console.error('[UserSettingsService] ❌ updateRegistrationDetails error:', error);
      throw error;
    }
  }

  /**
   * Save Another Registration (Add New Role)
   * Creates a new user/role registration for the company
   * 
   * @param request - Complete registration payload
   * @returns Promise<SaveAnotherRegistrationResponse>
   */
  async saveAnotherRegistration(
    request: SaveAnotherRegistrationRequest
  ): Promise<SaveAnotherRegistrationResponse> {
    console.log('[UserSettingsService] saveAnotherRegistration called');
    console.log('[UserSettingsService] Request payload:', {
      companyRegGenId: request.companyRegGenId,
      registrationBy: request.registrationBy,
      fullName: request.fullName,
      emailId: request.emailId,
      phoneNo: request.phoneNo,
      professionalType: request.professionalType,
      branchIdList: request.branchIdList,
    });

    const route = REGISTRATION_ROUTES.Regestration_Save;
    const url = buildMainApiUrl(route);

    console.log('[UserSettingsService] Full URL:', url);
    console.log('[UserSettingsService] Full request body:', request);

    try {
      const response: AxiosResponse<SaveAnotherRegistrationResponse> = await this.axiosInstance.post(url, request);
      console.log('[UserSettingsService] ✅ saveAnotherRegistration response:', response.data);
      console.log('[UserSettingsService] User ID:', response.data.data?.userId);
      console.log('[UserSettingsService] Reg Code:', response.data.data?.regCode);
      return response.data;
    } catch (error) {
      console.error('[UserSettingsService] ❌ saveAnotherRegistration error:', error);
      throw error;
    }
  }

  /**
   * Get Vehicle Details
   * Fetches vehicle details based on vehicle type
   * 
   * @param request - Request parameters (vehicleType)
   * @returns Promise<GetVehicleDetailsResponse>
   */
  async getVehicleDetails(
    request: GetVehicleDetailsRequest
  ): Promise<GetVehicleDetailsResponse> {
    console.log('[UserSettingsService] getVehicleDetails called with:', request);

    const route = USER_SETTINGS_ROUTES.Get_Vehicle_Details;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(request);
    const fullUrl = `${url}?${queryString}`;

    console.log('[UserSettingsService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<GetVehicleDetailsResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[UserSettingsService] ✅ getVehicleDetails response:', response.data);
      console.log('[UserSettingsService] Response data structure:', {
        hasVehicleDetails: !!response.data.data,
        vehicleCount: response.data.data.length,
      });
      return response.data;
    } catch (error) {
      console.error('[UserSettingsService] ❌ getVehicleDetails error:', error);
      throw error;
    }
  }

  /**
   * Save Vehicle Master
   * Adds a new vehicle to the master list
   * 
   * @param request - Complete vehicle master payload
   * @returns Promise<SaveVehicleMasterResponse>
   */
  async saveVehicleMaster(
    request: SaveVehicleMasterRequest
  ): Promise<SaveVehicleMasterResponse> {
    console.log('[UserSettingsService] saveVehicleMaster called');
    console.log('[UserSettingsService] Request payload:', {
      type: request.type,
      company: request.company,
      model: request.model,
      variant: request.variant,
      seatingCapacity: request.seatingCapacity,
      cubicCapacity: request.cubicCapacity,
      ladenWeight: request.ladenWeight,
      unladenWeight: request.unladenWeight,
      fule: request.fule,
    });

    const route = USER_SETTINGS_ROUTES.Save_Vehicle_Master;
    const url = buildMainApiUrl(route);

    console.log('[UserSettingsService] Full URL:', url);
    console.log('[UserSettingsService] Full request body:', request);

    try {
      const response: AxiosResponse<SaveVehicleMasterResponse> = await this.axiosInstance.post(url, request);
      console.log('[UserSettingsService] ✅ saveVehicleMaster response:', response.data);
      console.log('[UserSettingsService] HTTP Status:', response.data.httpStatus);
      console.log('[UserSettingsService] Message:', response.data.message);
      return response.data;
    } catch (error) {
      console.error('[UserSettingsService] ❌ saveVehicleMaster error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const userSettingsService = new UserSettingsService();

console.log('[UserSettingsService] UserSettingsService initialized and exported');
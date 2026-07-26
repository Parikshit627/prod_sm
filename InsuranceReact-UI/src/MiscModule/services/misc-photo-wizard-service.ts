import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { miscPhotoWizardRoutes } from '../api-constants/routes/miscPhotoWizardRoutes';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Upload Photo Request
 */
export interface UploadPhotoRequest {
  referenceNo: string;
  insuranceClaimId: number;
  category: string;
  caption?: string;
  file: File;
}

/**
 * Upload Photo Response
 */
export interface UploadPhotoResponse {
  httpStatus: string;
  message: string;
  data: {
    photoId: string;
    photoUrl: string;
    thumbnailUrl?: string;
  };
}

/**
 * Get Photos Request Params
 */
export interface GetPhotosParams {
  referenceNo: string;
  insuranceClaimId: number;
  category?: string; // Optional - if not provided, returns all photos
}

/**
 * Photo Item
 */
export interface PhotoItem {
  photoId: string;
  category: string;
  caption: string;
  photoUrl: string;
  thumbnailUrl?: string;
  uploadedAt: string;
  uploadedBy: string;
  fileSize?: number;
  fileName?: string;
}

/**
 * Get Photos Response
 */
export interface GetPhotosResponse {
  httpStatus: string;
  data: PhotoItem[];
}

/**
 * Delete Photo Request Params
 */
export interface DeletePhotoParams {
  photoId: string;
}

/**
 * Delete Photo Response
 */
export interface DeletePhotoResponse {
  httpStatus: string;
  message: string;
}

/**
 * Update Photo Details Request
 */
export interface UpdatePhotoDetailsRequest {
  photoId: string;
  caption?: string;
  category?: string;
}

/**
 * Update Photo Details Response
 */
export interface UpdatePhotoDetailsResponse {
  httpStatus: string;
  message: string;
}

/**
 * Photo Category
 */
export interface PhotoCategory {
  categoryId: string;
  categoryName: string;
  description?: string;
}

/**
 * Get Photo Categories Response
 */
export interface GetPhotoCategoriesResponse {
  httpStatus: string;
  data: PhotoCategory[];
}

/**
 * Coordinate Item
 */
export interface CoordinateItem {
  cattleCoordinatesGenId?: number;
  latitude: string;
  longitude: string;
  address?: string;
  createdDtm?: string;
  updatedDtm?: string | null;
}

/**
 * Save Cattle Coordinates Request
 */
export interface SaveCattleCoordinatesRequest {
  assetDetail: string;
  companyGenId: string;
  referenceNo: string;
  cattleIntimationGenId: string;
  coordinates: Array<{
    latitude: string;
    longitude: string;
  }>;
}

/**
 * Save Cattle Coordinates Response
 */
export interface SaveCattleCoordinatesResponse {
  message: string;
  data: {
    cattleIntimationGenId: number;
    assetDetail: string;
    referenceNo: string;
    companyGenId: string;
    coordinates: CoordinateItem[];
  };
  httpStatus: string;
  name: string | null;
}

/**
 * Get Cattle Coordinates Params
 */
export interface GetCattleCoordinatesParams {
  cattleIntimationGenId: string;
}

/**
 * Get Cattle Coordinates Response
 */
export interface GetCattleCoordinatesResponse {
  message: string;
  data: {
    cattleIntimationGenId: number;
    assetDetail: string;
    referenceNo: string;
    companyGenId: string;
    coordinates: CoordinateItem[];
  };
  httpStatus: string;
  name: string | null;
}

// ============================================================================
// Misc Photo Wizard Service
// ============================================================================

class MiscPhotoWizardService {
  private apiService: AxiosInstance;

  constructor() {
    console.log('[MiscPhotoWizardService] Initializing misc photo wizard service');
    this.apiService = axios.create({
      timeout: 60000, // Longer timeout for file uploads
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('[MiscPhotoWizardService] Misc photo wizard service initialized');
  }

  /**
   * Upload Photo
   * Uploads a photo for a miscellaneous case
   */
  async uploadPhoto(request: UploadPhotoRequest): Promise<UploadPhotoResponse> {
    console.log('[MiscPhotoWizardService] Uploading photo:', {
      referenceNo: request.referenceNo,
      insuranceClaimId: request.insuranceClaimId,
      category: request.category,
      caption: request.caption,
      fileName: request.file.name,
      fileSize: request.file.size,
    });
    
    const formData = new FormData();
    formData.append('referenceNo', request.referenceNo);
    formData.append('insuranceClaimId', request.insuranceClaimId.toString());
    formData.append('category', request.category);
    if (request.caption) {
      formData.append('caption', request.caption);
    }
    formData.append('file', request.file);
    
    const route = miscPhotoWizardRoutes.Upload_Photo;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscPhotoWizardService] POST URL:', url);
    
    const response: AxiosResponse<UploadPhotoResponse> = await this.apiService.post(url, formData);
    console.log('[MiscPhotoWizardService] Upload photo response:', response.data);
    return response.data;
  }

  /**
   * Get Photos
   * Fetches all photos for a specific category or all photos
   */
  async getPhotos(params: GetPhotosParams): Promise<GetPhotosResponse> {
    console.log('[MiscPhotoWizardService] Getting photos:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('referenceNo', params.referenceNo);
    queryParams.append('insuranceClaimId', params.insuranceClaimId.toString());
    
    if (params.category) {
      queryParams.append('category', params.category);
    }
    
    const route = miscPhotoWizardRoutes.Get_Photos;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscPhotoWizardService] Full URL:', fullUrl);
    
    // Override Content-Type for GET requests
    const response: AxiosResponse<GetPhotosResponse> = await axios.get(fullUrl, {
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MiscPhotoWizardService] Get photos response:', response.data);
    return response.data;
  }

  /**
   * Delete Photo
   * Deletes a specific photo
   */
  async deletePhoto(params: DeletePhotoParams): Promise<DeletePhotoResponse> {
    console.log('[MiscPhotoWizardService] Deleting photo:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('photoId', params.photoId);
    
    const route = miscPhotoWizardRoutes.Delete_Photo;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscPhotoWizardService] DELETE URL:', fullUrl);
    
    // Override Content-Type for DELETE requests
    const response: AxiosResponse<DeletePhotoResponse> = await axios.delete(fullUrl, {
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MiscPhotoWizardService] Delete photo response:', response.data);
    return response.data;
  }

  /**
   * Update Photo Details
   * Updates photo caption, category, or other metadata
   */
  async updatePhotoDetails(request: UpdatePhotoDetailsRequest): Promise<UpdatePhotoDetailsResponse> {
    console.log('[MiscPhotoWizardService] Updating photo details:', request);
    
    const route = miscPhotoWizardRoutes.Update_Photo_Details;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscPhotoWizardService] PUT URL:', url);
    
    // Override Content-Type for PUT requests
    const response: AxiosResponse<UpdatePhotoDetailsResponse> = await axios.put(url, request, {
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MiscPhotoWizardService] Update photo details response:', response.data);
    return response.data;
  }

  /**
   * Get Photo Categories
   * Fetches available photo categories for miscellaneous cases
   */
  async getPhotoCategories(): Promise<GetPhotoCategoriesResponse> {
    console.log('[MiscPhotoWizardService] Getting photo categories');
    
    const route = miscPhotoWizardRoutes.Get_Photo_Categories;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscPhotoWizardService] GET URL:', url);
    
    // Override Content-Type for GET requests
    const response: AxiosResponse<GetPhotoCategoriesResponse> = await axios.get(url, {
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MiscPhotoWizardService] Get photo categories response:', response.data);
    return response.data;
  }

  /**
   * Save Cattle Coordinates
   * Saves cattle coordinates for a specific asset
   */
  async saveCattleCoordinates(request: SaveCattleCoordinatesRequest): Promise<SaveCattleCoordinatesResponse> {
    console.log('[MiscPhotoWizardService] Saving cattle coordinates:', request);
    
    const route = miscPhotoWizardRoutes.Save_Cattle_Coordinates;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscPhotoWizardService] POST URL:', url);
    
    const response: AxiosResponse<SaveCattleCoordinatesResponse> = await axios.post(url, request, {
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MiscPhotoWizardService] Save cattle coordinates response:', response.data);
    return response.data;
  }

  /**
   * Get Cattle Coordinates
   * Fetches cattle coordinates for a specific asset
   */
  async getCattleCoordinates(params: GetCattleCoordinatesParams): Promise<any> {

  console.log('[MiscPhotoWizardService] Getting cattle coordinates:', params);

  const queryParams = new URLSearchParams();
  queryParams.append('cattleIntimationGenId', params.cattleIntimationGenId);

  const route = miscPhotoWizardRoutes.Get_Cattle_Coordinates;
  const baseUrl = buildMainApiUrl(route);
  const fullUrl = `${baseUrl}?${queryParams.toString()}`;

  console.log('[MiscPhotoWizardService] Full URL:', fullUrl);

  const response = await axios.get(fullUrl, {
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const coordinates = response.data?.data?.coordinates;

  if (!Array.isArray(coordinates) || coordinates.length === 0) {
    return null;
  }

  // ⭐ Get latest coordinate using createdDtm
  const latestCoordinate = coordinates.sort(
    (a: any, b: any) =>
      new Date(b.createdDtm).getTime() - new Date(a.createdDtm).getTime()
  )[0];

  console.log('[MiscPhotoWizardService] Latest coordinates:', latestCoordinate);

  return latestCoordinate;
}
}

export const miscPhotoWizardService = new MiscPhotoWizardService();
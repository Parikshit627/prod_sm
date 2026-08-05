/**
 * File System Service
 * Service layer for file system operations including media uploads, fetches, and deletions
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl, buildFileSystemApiUrl, fileSystemRoutes } from '../api-constants';

/**
 * File System API Request/Response Types
 */

// ============================================
// MEDIA FILE INTERFACES
// ============================================

/**
 * Image File Structure
 */
export interface ImageFile {
  imgUuid: string;
  imgName: string;
  imgType: string;
  imgUploadTime: string; // ISO Date string
  imgTime: string; // ISO Date string
}

/**
 * Video File Structure
 */
export interface VideoFile {
  videoUUID: string;
  videoName: string;
  videoType: string;
  videoUploadTime: string; // ISO Date string
}

/**
 * Document File Structure
 */
export interface DocumentFile {
  docUuid: string;
  docName: string;
  docType: string;
  docUploadTime: string; // ISO Date string
}

// ============================================
// UPLOAD MEDIA FILE (FINAL SUBMISSION)
// ============================================

/**
 * Upload Media File Request (Final Submission)
 */
export interface UploadMediaFileRequest {
  vehicleNumber: string;
  insurenceGenId: string;
  referenceNo: string;
  companyGenId: string;
  applicationType?: string;
  images: ImageFile[];
  video: VideoFile[];
  documents: DocumentFile[];
  action: string; // e.g., "submit"
}

/**
 * Upload Media File Response
 */
export interface UploadMediaFileResponse {
  httpStatus: string;
  message: string;
  [key: string]: any;
}

// ============================================
// SAVE FILE SYSTEM DATA (INDIVIDUAL FILE UPLOAD)
// ============================================

/**
 * Save File System Data Response
 */
export interface SaveFileSystemDataResponse {
  uuid: string;
  [key: string]: any;
}

// ============================================
// GET FILE SYSTEM DATA
// ============================================

/**
 * Get File System Data Request
 */
export interface GetFileSystemDataRequest {
  referenceNo: string;
  type: string; // 'images' or 'document'
  page: number; // 0-indexed
  size: number;
}

/**
 * File System Data Item
 */
export interface FileSystemDataItem {
  docName: string;
  docUuid: string;
  docType: string; // e.g., 'png', 'pdf'
  fileType: string; // MIME type
  uploadType: string;
  base64Data: string; // Base64 encoded file content
}

/**
 * Get File System Data Response
 */
export interface GetFileSystemDataResponse {
  httpStatus: string;
  data: FileSystemDataItem[];
}

// ============================================
// AI PROCESSED DETAILS
// ============================================

/**
 * AI Component Detail
 */
export interface AIComponentDetail {
  name: string;
  images: string[]; // List of image UUIDs
}

/**
 * Get AI Processed Details Request
 */
export interface GetAIProcessedDetailsRequest {
  insuranceGenId: string;
}

/**
 * Get AI Processed Details Response
 */
export interface GetAIProcessedDetailsResponse {
  httpStatus: string;
  data: {
    componentDetails: AIComponentDetail[];
  };
}

// ============================================
// GET FILE RESTORE (AI IMAGE FETCH)
// ============================================

/**
 * Get File Restore Request
 */
export interface GetFileRestoreRequest {
  uuid: string;
  referenceNo: string;
  uploadType?: string; // Default: 'aiResources'
}

/**
 * Get File Restore Response
 */
export interface GetFileRestoreResponse {
  httpStatus: string;
  data: {
    base64Data: string; // Base64 encoded image data
  };
}

// ============================================
// DELETE MEDIA FILE
// ============================================

/**
 * Delete Media File Request
 */
export interface DeleteMediaFileRequest {
  docUuid: string;
}

/**
 * Delete Media File Response
 */
export interface DeleteMediaFileResponse {
  httpStatus: string;
  message: string;
  [key: string]: any;
}

// ============================================
// MOBILE APK IMAGE VIEW (FETCH DOCUMENTS/IMAGES)
// ============================================

/**
 * Photo Wizard Document Item
 */
export interface PhotoWizardDocumentItem {
  docName: string;
  docUuid: string;
  docType: string;
  saveStatus: boolean;
  page: number;
  slot: number;
  documentId: number;
}

/**
 * Mobile Apk Image View Request
 */
export interface MobileApkImageViewRequest {
  vehicleNumber: string;
  insurenceGenId: string;
  companyGenId: string;
  requestFor: string; // 'images' or 'documents'
}

/**
 * Mobile Apk Image View Response
 */
export interface MobileApkImageViewResponse {
  httpStatus: string;
  data: PhotoWizardDocumentItem[];
}

// ============================================
// SAVE PHOTO WIZARD STATUS
// ============================================

/**
 * Photo Wizard Document Layout
 */
export interface PhotoWizardDocumentLayout {
  documentId: number;
  page: number;
  slot: number;
}

/**
 * Save Photo Wizard Status Request
 */
export interface SavePhotoWizardStatusRequest {
  companyGenId: string;
  insurenceGenId: string;
  documents: PhotoWizardDocumentLayout[];
}

/**
 * Save Photo Wizard Status Response
 */
export interface SavePhotoWizardStatusResponse {
  httpStatus: string;
  message: string;
  [key: string]: any;
}

// ============================================
// SERVICE CLASS
// ============================================

/**
 * File System Service Class
 * Handles all file system operations
 */
class FileSystemService {
  private axiosInstance: AxiosInstance;

  constructor() {
    console.log('[FileSystemService] Initializing FileSystemService');
    this.axiosInstance = axios.create({
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * 1. Upload Media File (Final Document Submission)
   * 
   * Submits the metadata of uploaded media files (images, videos, documents) 
   * linked to the survey.
   * 
   * @param request - Media file metadata
   * @returns Promise<UploadMediaFileResponse>
   */
  async uploadMediaFile(
    request: UploadMediaFileRequest
  ): Promise<UploadMediaFileResponse> {
    console.log('[FileSystemService] uploadMediaFile called');
    console.log('[FileSystemService] Request payload:', {
      vehicleNumber: request.vehicleNumber,
      referenceNo: request.referenceNo,
      action: request.action,
      imagesCount: request.images.length,
      videosCount: request.video.length,
      documentsCount: request.documents.length,
    });

    const route = fileSystemRoutes.UPLOAD_MEDIA_FILE;
    const url = buildMainApiUrl(route);

    console.log('[FileSystemService] Full URL:', url);
    console.log('[FileSystemService] Full request body:', request);

    try {
      const response: AxiosResponse<UploadMediaFileResponse> = await this.axiosInstance.post(url, request);
      console.log('[FileSystemService] ✅ uploadMediaFile response:', response.data);
      console.log('[FileSystemService] HTTP Status:', response.data.httpStatus);
      console.log('[FileSystemService] Message:', response.data.message);
      return response.data;
    } catch (error) {
      console.error('[FileSystemService] ❌ uploadMediaFile error:', error);
      throw error;
    }
  }

  /**
   * 2. Save File System Data (Individual File Upload)
   * 
   * Uploads a single file to the file system using multipart/form-data.
   * 
   * @param file - File object to upload
   * @param uploadType - Type of upload (e.g., 'images', 'documents')
   * @param referenceNo - Reference number
   * @returns Promise<SaveFileSystemDataResponse>
   */
  async saveFileSystemData(
    file: File,
    uploadType: string,
    referenceNo: string
  ): Promise<SaveFileSystemDataResponse> {
    console.log('[FileSystemService] saveFileSystemData called');
    console.log('[FileSystemService] File name:', file.name);
    console.log('[FileSystemService] Upload type:', uploadType);
    console.log('[FileSystemService] Reference No:', referenceNo);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('uploadType', uploadType);
    formData.append('referenceNo', referenceNo);

    const route = fileSystemRoutes.SAVE_FILE_SYSTEM_DATA;
    const url = buildFileSystemApiUrl(route); // Using apiFileSystem base URL

    console.log('[FileSystemService] Full URL:', url);
    console.log('[FileSystemService] Uploading file with FormData');

    try {
      const response: AxiosResponse<SaveFileSystemDataResponse> = await this.axiosInstance.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('[FileSystemService] ✅ saveFileSystemData response:', response.data);
      console.log('[FileSystemService] File UUID:', response.data.uuid);
      return response.data;
    } catch (error) {
      console.error('[FileSystemService] ❌ saveFileSystemData error:', error);
      throw error;
    }
  }

  /**
   * 3. Get File System Data
   * 
   * Fetches paginated list of media files (images, videos, or documents) 
   * associated with a reference number.
   * 
   * @param request - Fetch parameters
   * @returns Promise<GetFileSystemDataResponse>
   */
  async getFileSystemData(
    request: GetFileSystemDataRequest
  ): Promise<GetFileSystemDataResponse> {
    console.log('[FileSystemService] getFileSystemData called with:', request);

    const route = fileSystemRoutes.GET_FILE_SYSTEM_DATA;
    const url = buildFileSystemApiUrl(route); // Using apiFileSystem base URL
    const fullUrl = `${url}?referenceNo=${encodeURIComponent(request.referenceNo)}&type=${encodeURIComponent(request.type)}&page=${request.page}&size=${request.size}`;

    console.log('[FileSystemService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<GetFileSystemDataResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[FileSystemService] ✅ getFileSystemData response:', response.data);
      console.log('[FileSystemService] Files count:', response.data.data?.length || 0);
      console.log('[FileSystemService] Files:', response.data.data?.map(item => ({
        docName: item.docName,
        docUuid: item.docUuid,
        docType: item.docType,
        uploadType: item.uploadType,
      })));
      return response.data;
    } catch (error) {
      console.error('[FileSystemService] ❌ getFileSystemData error:', error);
      throw error;
    }
  }

  /**
   * 4. Get AI Processed Details
   * 
   * Fetches AI-processed component details associated with an insurance claim ID.
   * 
   * @param request - Request parameters
   * @returns Promise<GetAIProcessedDetailsResponse>
   */
  async getAIProcessedDetails(
    request: GetAIProcessedDetailsRequest
  ): Promise<GetAIProcessedDetailsResponse> {
    console.log('[FileSystemService] getAIProcessedDetails called with:', request);

    const route = fileSystemRoutes.GET_AI_PROCESSED_DETAILS;
    const url = buildMainApiUrl(route);
    const fullUrl = `${url}?insuranceGenId=${encodeURIComponent(request.insuranceGenId)}`;

    console.log('[FileSystemService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<GetAIProcessedDetailsResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[FileSystemService] ✅ getAIProcessedDetails response:', response.data);
      console.log('[FileSystemService] Components count:', response.data.data?.componentDetails?.length || 0);
      console.log('[FileSystemService] Component details:', response.data.data?.componentDetails?.map(item => ({
        name: item.name,
        imagesCount: item.images.length,
      })));
      return response.data;
    } catch (error) {
      console.error('[FileSystemService] ❌ getAIProcessedDetails error:', error);
      throw error;
    }
  }

  /**
   * 5. Get File Restore (AI Image Fetch)
   * 
   * Fetches a specific AI-processed image by UUID.
   * 
   * @param request - Request parameters
   * @returns Promise<GetFileRestoreResponse>
   */
  async getFileRestore(
    request: GetFileRestoreRequest
  ): Promise<GetFileRestoreResponse> {
    console.log('[FileSystemService] getFileRestore called with:', request);

    const uploadType = request.uploadType || 'aiResources';
    const route = fileSystemRoutes.GET_FILE_RESTORE;
    const url = buildMainApiUrl(route);
    const fullUrl = `${url}?uuid=${encodeURIComponent(request.uuid)}&referenceNo=${encodeURIComponent(request.referenceNo)}&uploadType=${encodeURIComponent(uploadType)}`;

    console.log('[FileSystemService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<GetFileRestoreResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[FileSystemService] ✅ getFileRestore response received');
      console.log('[FileSystemService] HTTP Status:', response.data.httpStatus);
      console.log('[FileSystemService] Base64 data length:', response.data.data?.base64Data?.length || 0);
      return response.data;
    } catch (error) {
      console.error('[FileSystemService] ❌ getFileRestore error:', error);
      throw error;
    }
  }

  /**
   * 6. Delete Media File
   * 
   * Deletes a specific media file by its UUID.
   * 
   * @param request - Request parameters
   * @returns Promise<DeleteMediaFileResponse>
   */
  async deleteMediaFile(
    request: DeleteMediaFileRequest
  ): Promise<DeleteMediaFileResponse> {
    console.log('[FileSystemService] deleteMediaFile called with:', request);

    const route = fileSystemRoutes.DELETE_MEDIA_FILE;
    const url = buildMainApiUrl(route);
    const fullUrl = `${url}?docUuid=${encodeURIComponent(request.docUuid)}`;

    console.log('[FileSystemService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<DeleteMediaFileResponse> = await this.axiosInstance.delete(fullUrl);
      console.log('[FileSystemService] ✅ deleteMediaFile response:', response.data);
      console.log('[FileSystemService] HTTP Status:', response.data.httpStatus);
      console.log('[FileSystemService] Message:', response.data.message);
      return response.data;
    } catch (error) {
      console.error('[FileSystemService] ❌ deleteMediaFile error:', error);
      throw error;
    }
  }

  /**
   * 7. Mobile Apk Image View (Fetch Documents/Images)
   * 
   * Fetches documents or images for a specific vehicle and insurance claim.
   * 
   * @param request - Request parameters
   * @returns Promise<MobileApkImageViewResponse>
   */
  async mobileApkImageView(
    request: MobileApkImageViewRequest
  ): Promise<MobileApkImageViewResponse> {
    console.log('[FileSystemService] mobileApkImageView called with:', request);

    const route = fileSystemRoutes.MOBILE_APK_IMAGE_VIEW;
    const url = buildMainApiUrl(route);
    const fullUrl = `${url}?vehicleNumber=${encodeURIComponent(request.vehicleNumber)}&insurenceGenId=${encodeURIComponent(request.insurenceGenId)}&companyGenId=${encodeURIComponent(request.companyGenId)}&requestFor=${encodeURIComponent(request.requestFor)}`;

    console.log('[FileSystemService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<MobileApkImageViewResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[FileSystemService] ✅ mobileApkImageView response:', response.data);
      console.log('[FileSystemService] Documents/Images count:', response.data.data?.length || 0);
      console.log('[FileSystemService] Documents/Images:', response.data.data?.map(item => ({
        docName: item.docName,
        docUuid: item.docUuid,
        docType: item.docType,
        saveStatus: item.saveStatus,
        page: item.page,
        slot: item.slot,
        documentId: item.documentId,
      })));
      return response.data;
    } catch (error) {
      console.error('[FileSystemService] ❌ mobileApkImageView error:', error);
      throw error;
    }
  }

  /**
   * 8. Save Photo Wizard Status
   * 
   * Saves the status of documents in the Photo Wizard.
   * 
   * @param request - Request parameters
   * @returns Promise<SavePhotoWizardStatusResponse>
   */
  async savePhotoWizardStatus(
    request: SavePhotoWizardStatusRequest
  ): Promise<SavePhotoWizardStatusResponse> {
    console.log('[FileSystemService] savePhotoWizardStatus called with:', request);

    const route = fileSystemRoutes.SAVE_PHOTO_WIZARD_STATUS;
    const url = buildMainApiUrl(route);

    console.log('[FileSystemService] Full URL:', url);
    console.log('[FileSystemService] Full request body:', request);

    try {
      const response: AxiosResponse<SavePhotoWizardStatusResponse> = await this.axiosInstance.post(url, request);
      console.log('[FileSystemService] ✅ savePhotoWizardStatus response:', response.data);
      console.log('[FileSystemService] HTTP Status:', response.data.httpStatus);
      console.log('[FileSystemService] Message:', response.data.message);
      return response.data;
    } catch (error) {
      console.error('[FileSystemService] ❌ savePhotoWizardStatus error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const fileSystemService = new FileSystemService();

console.log('[FileSystemService] FileSystemService initialized and exported');
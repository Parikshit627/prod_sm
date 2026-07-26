/**
 * File System API Routes
 * 
 * This file contains all API route constants related to file system operations
 * including file uploads, fetches, and deletions for survey wizard media files.
 */

export const fileSystemRoutes = {
  // Upload media file metadata (final submission)
  UPLOAD_MEDIA_FILE: '/surveyWizad/finalDocumentSubmission',
  
  // Upload single file to file system
  SAVE_FILE_SYSTEM_DATA: '/restore/uploadFile',
  
  // Fetch files from file system
  GET_FILE_SYSTEM_DATA: '/restore/fetchFileFromFileSystem',
  
  // Fetch documents or images for survey (Photo Wizard)
  MOBILE_APK_IMAGE_VIEW: '/surveyWizad/finalDocumentView',
  
  // Get AI processed component details
  GET_AI_PROCESSED_DETAILS: '/aiData/getComponentDetails',
  
  // Get file by reference number and UUID (AI resources)
  GET_FILE_RESTORE: '/restore/getFileByReferenceNoAndUid',
  
  // Delete media file by UUID
  DELETE_MEDIA_FILE: '/surveyWizad/deleteDocument/',
  
  // Save photo wizard layout status
  SAVE_PHOTO_WIZARD_STATUS: '/surveyWizad/save/StatusPhotoWizard'
} as const;

export type FileSystemRoute = typeof fileSystemRoutes[keyof typeof fileSystemRoutes];
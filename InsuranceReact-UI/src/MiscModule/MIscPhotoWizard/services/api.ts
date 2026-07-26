
import type { GalleryItem } from '../App';
import type { SurveyDetails } from '../MiscModule/MIscPhotoWizard/SurveyDetailsModal';

// API Configuration - Safe access to environment variables
const getEnvVar = (key: string, defaultValue: string = ''): string => {
  try {
    return import.meta?.env?.[key] || defaultValue;
  } catch {
    return defaultValue;
  }
};

const API_BASE_URL = getEnvVar('VITE_API_BASE_URL', 'https://api.surveymaster.com');
const API_KEY = getEnvVar('VITE_API_KEY', '');

// Integration mode - determines if app is connected to external API
export const isIntegrationMode = (): boolean => {
  try {
    return !!API_KEY && !!localStorage.getItem('surveymaster_session');
  } catch {
    return false;
  }
};

/**
 * Survey API Response Types
 */
export interface SurveyDetailsResponse {
  referenceNumber: string;
  claimId?: string;
  department: 'Motor' | 'Marine' | 'Health' | 'Fire' | 'Engineering' | 'Miscellaneous';
  assetDetails: string;
  vehicleNumber?: string;
  companyName?: string;
  surveyorName?: string;
  entityType: 'Company' | 'Individual';
  phoneNumber?: string;
  email?: string;
  website?: string;
  address?: string;
}

export interface PhotosResponse {
  photos: Array<{
    id: string;
    name: string;
    url: string;
    category: 'initial' | 'intermediate' | 'complete' | 'spot';
    uploadedAt: string;
    fileSize: number;
  }>;
  total: number;
  page: number;
  hasMore: boolean;
}

export interface DocumentsResponse {
  documents: Array<{
    id: string;
    name: string;
    url: string;
    type: string;
    isPDF: boolean;
    uploadedAt: string;
    fileSize: number;
  }>;
  total: number;
  page: number;
  hasMore: boolean;
}

/**
 * Authentication - Connect to SURVEYMASTER
 */
export const authenticateWithSurveyMaster = async (
  username: string,
  password: string
): Promise<{ success: boolean; session?: string; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY,
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      throw new Error('Authentication failed');
    }

    const data = await response.json();

    // Store session token
    localStorage.setItem('surveymaster_session', data.sessionToken);

    return { success: true, session: data.sessionToken };
  } catch (error) {
    console.error('Authentication error:', error);
    return { success: false, error: 'Failed to connect to SURVEYMASTER' };
  }
};

/**
 * Fetch Survey Details by Reference Number
 */
export const fetchSurveyDetails = async (
  referenceNumber: string
): Promise<SurveyDetailsResponse | null> => {
  try {
    const session = localStorage.getItem('surveymaster_session');
    if (!session) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_BASE_URL}/api/survey/${referenceNumber}`, {
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY,
        'Authorization': `Bearer ${session}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch survey details');
    }

    return await response.json();
  } catch (error) {
    console.error('Fetch survey details error:', error);
    return null;
  }
};

/**
 * Fetch Photos in batches (10 per request to control traffic)
 */
export const fetchPhotos = async (
  referenceNumber: string,
  page: number = 1,
  limit: number = 10
): Promise<PhotosResponse | null> => {
  try {
    const session = localStorage.getItem('surveymaster_session');
    if (!session) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(
      `${API_BASE_URL}/api/survey/${referenceNumber}/photos?page=${page}&limit=${limit}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY,
          'Authorization': `Bearer ${session}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch photos');
    }

    return await response.json();
  } catch (error) {
    console.error('Fetch photos error:', error);
    return null;
  }
};

/**
 * Fetch Documents in batches (10 per request)
 */
export const fetchDocuments = async (
  referenceNumber: string,
  page: number = 1,
  limit: number = 10
): Promise<DocumentsResponse | null> => {
  try {
    const session = localStorage.getItem('surveymaster_session');
    if (!session) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(
      `${API_BASE_URL}/api/survey/${referenceNumber}/documents?page=${page}&limit=${limit}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY,
          'Authorization': `Bearer ${session}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch documents');
    }

    return await response.json();
  } catch (error) {
    console.error('Fetch documents error:', error);
    return null;
  }
};

/**
 * Load Survey Data - Fetches all required data for a survey case
 */
export const loadSurveyData = async (referenceNumber: string): Promise<{
  surveyDetails: SurveyDetailsResponse | null;
  photos: GalleryItem[];
  documents: GalleryItem[];
}> => {
  // Fetch survey details
  const surveyDetails = await fetchSurveyDetails(referenceNumber);

  // Fetch all photos (paginated)
  const photos: GalleryItem[] = [];
  let photoPage = 1;
  let hasMorePhotos = true;

  while (hasMorePhotos) {
    const photosResponse = await fetchPhotos(referenceNumber, photoPage, 10);
    if (photosResponse && photosResponse.photos.length > 0) {
      photos.push(...photosResponse.photos.map(photo => ({
        id: photo.id,
        name: photo.name,
        type: 'photo' as const,
        imageUrl: photo.url,
        category: photo.category,
        source: 'api' as const,
      })));
      hasMorePhotos = photosResponse.hasMore;
      photoPage++;
    } else {
      hasMorePhotos = false;
    }
  }

  // Fetch all documents (paginated)
  const documents: GalleryItem[] = [];
  let docPage = 1;
  let hasMoreDocs = true;

  while (hasMoreDocs) {
    const docsResponse = await fetchDocuments(referenceNumber, docPage, 10);
    if (docsResponse && docsResponse.documents.length > 0) {
      documents.push(...docsResponse.documents.map(doc => ({
        id: doc.id,
        name: doc.name,
        type: 'document' as const,
        imageUrl: doc.url,
        documentType: doc.type,
        isPDF: doc.isPDF,
        source: 'api' as const,
      })));
      hasMoreDocs = docsResponse.hasMore;
      docPage++;
    } else {
      hasMoreDocs = false;
    }
  }

  return { surveyDetails, photos, documents };
};

/**
 * Submit Sheet Configuration - Save sheet back to SURVEYMASTER
 */
export const submitSheet = async (
  referenceNumber: string,
  sheetData: {
    photos: any[];
    documents: any[];
    pdfUrl?: string;
  }
): Promise<{ success: boolean; error?: string }> => {
  try {
    const session = localStorage.getItem('surveymaster_session');
    if (!session) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_BASE_URL}/api/survey/${referenceNumber}/sheet`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY,
        'Authorization': `Bearer ${session}`,
      },
      body: JSON.stringify(sheetData),
    });

    if (!response.ok) {
      throw new Error('Failed to submit sheet');
    }

    return { success: true };
  } catch (error) {
    console.error('Submit sheet error:', error);
    return { success: false, error: 'Failed to submit sheet to SURVEYMASTER' };
  }
};

/**
 * Disconnect from SURVEYMASTER
 */
export const disconnectFromSurveyMaster = () => {
  localStorage.removeItem('surveymaster_session');
};
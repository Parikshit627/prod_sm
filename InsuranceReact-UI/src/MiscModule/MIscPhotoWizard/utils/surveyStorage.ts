/**
 * Survey Storage Utility - Mock Cloud Storage
 * 
 * Simulates cloud storage using localStorage for demo purposes.
 * In production, this would connect to SURVEYMASTER API.
 * 
 * Features:
 * - Generate unique survey IDs
 * - Store survey data with photos and documents
 * - Retrieve survey data for viewer page
 * - Automatic expiration (optional)
 */

export interface StoredPhoto {
  id: string;
  name: string;
  imageUrl?: string;
  category?: 'initial' | 'intermediate' | 'complete' | 'spot';
  customName?: string;
}

export interface StoredDocument {
  id: string;
  name: string;
  documentType?: string;
  imageUrl?: string;
  isPDF?: boolean;
  customName?: string;
}

export interface SurveyData {
  surveyId: string;
  surveyReference: string;
  department: string;
  createdAt: string;
  expiresAt?: string;
  photos: StoredPhoto[];
  documents: StoredDocument[];
  metadata: {
    photoSheetCount: number;
    documentSheetCount: number;
    totalPhotos: number;
    totalDocuments: number;
  };
}

const STORAGE_PREFIX = 'survey_';
const EXPIRY_DAYS = 30; // Survey data expires after 30 days

/**
 * Generate unique survey ID
 * Format: SM-YYYYMMDD-XXXXX (e.g., SM-20251222-AB3F9)
 */
export function generateSurveyId(): string {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const randomStr = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `SM-${dateStr}-${randomStr}`;
}

/**
 * Save survey data to mock cloud storage
 */
export function saveSurveyData(data: Omit<SurveyData, 'surveyId' | 'createdAt' | 'expiresAt'>): string {
  const surveyId = generateSurveyId();
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + EXPIRY_DAYS * 24 * 60 * 60 * 1000).toISOString();
  
  const surveyData: SurveyData = {
    surveyId,
    createdAt,
    expiresAt,
    ...data,
  };
  
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${surveyId}`, JSON.stringify(surveyData));
    console.log(`✅ Survey saved with ID: ${surveyId}`);
    return surveyId;
  } catch (error) {
    console.error('❌ Failed to save survey data:', error);
    throw new Error('Failed to save survey data to storage');
  }
}

/**
 * Retrieve survey data from mock cloud storage
 */
export function getSurveyData(surveyId: string): SurveyData | null {
  try {
    const data = localStorage.getItem(`${STORAGE_PREFIX}${surveyId}`);
    if (!data) {
      console.warn(`⚠️ Survey not found: ${surveyId}`);
      return null;
    }
    
    const surveyData: SurveyData = JSON.parse(data);
    
    // Check if expired
    if (surveyData.expiresAt && new Date(surveyData.expiresAt) < new Date()) {
      console.warn(`⚠️ Survey expired: ${surveyId}`);
      localStorage.removeItem(`${STORAGE_PREFIX}${surveyId}`);
      return null;
    }
    
    console.log(`✅ Survey loaded: ${surveyId}`);
    return surveyData;
  } catch (error) {
    console.error('❌ Failed to retrieve survey data:', error);
    return null;
  }
}

/**
 * Update existing survey data
 */
export function updateSurveyData(surveyId: string, updates: Partial<Omit<SurveyData, 'surveyId' | 'createdAt'>>): boolean {
  try {
    const existing = getSurveyData(surveyId);
    if (!existing) return false;
    
    const updated: SurveyData = {
      ...existing,
      ...updates,
      surveyId: existing.surveyId, // Preserve ID
      createdAt: existing.createdAt, // Preserve creation date
    };
    
    localStorage.setItem(`${STORAGE_PREFIX}${surveyId}`, JSON.stringify(updated));
    console.log(`✅ Survey updated: ${surveyId}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to update survey data:', error);
    return false;
  }
}

/**
 * Delete survey data
 */
export function deleteSurveyData(surveyId: string): boolean {
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${surveyId}`);
    console.log(`✅ Survey deleted: ${surveyId}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to delete survey data:', error);
    return false;
  }
}

/**
 * List all surveys (for admin/debugging)
 */
export function listAllSurveys(): SurveyData[] {
  const surveys: SurveyData[] = [];
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      try {
        const data = localStorage.getItem(key);
        if (data) {
          surveys.push(JSON.parse(data));
        }
      } catch (error) {
        console.error(`Failed to parse survey: ${key}`, error);
      }
    }
  }
  
  return surveys.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Clean up expired surveys
 */
export function cleanupExpiredSurveys(): number {
  let cleaned = 0;
  const now = new Date();
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      try {
        const data = localStorage.getItem(key);
        if (data) {
          const survey: SurveyData = JSON.parse(data);
          if (survey.expiresAt && new Date(survey.expiresAt) < now) {
            localStorage.removeItem(key);
            cleaned++;
          }
        }
      } catch (error) {
        console.error(`Failed to check survey expiry: ${key}`, error);
      }
    }
  }
  
  if (cleaned > 0) {
    console.log(`🧹 Cleaned up ${cleaned} expired survey(s)`);
  }
  
  return cleaned;
}

/**
 * Generate shareable URL for survey viewer
 */
export function generateViewerUrl(surveyId: string): string {
  const baseUrl = window.location.origin;
  return `${baseUrl}/viewer?id=${surveyId}`;
}

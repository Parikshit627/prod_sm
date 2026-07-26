/**
 * ANNEXURE Module - Data Configuration
 * 
 * Minimal data structure for Annexure Report module
 * 
 * TODO: Backend Integration
 * - Replace with API calls to your backend
 * - Expected endpoint: GET/POST /api/annexure-reports/:id
 * - Payload shape: { reportId: string, fields: Record<string, string> }
 * - Add Zod validation for runtime type safety
 */

export interface AnnexureFieldData {
  [key: string]: string;
}

/**
 * Initial data structure for Annexure report fields
 * Used as defaults when creating new reports
 */
export const initialAnnexureData: AnnexureFieldData = {
  // Cover Page - Basic Info (minimal defaults)
  'cover-insured-name': '',
  'cover-policy-no': '',
  'cover-claim-no': '',
  'cover-date': '',
  'cover-broker-name': '',
  
  // Check-List Page Fields
  'check-list-insured-name': '',
  'check-list-address': '',
  'check-list-contact-no': '',
  'check-list-date-time-loss': '',
  'check-list-investigator': '',
  'check-list-office-use': ''
};

/**
 * Tab configuration for Annexure navigation
 */
export interface TabConfig {
  id: string;
  label: string;
  description?: string;
}

export const annexureTabsConfig: TabConfig[] = [
  { id: 'cover-page', label: 'Cover-Page', description: 'Report cover page with basic details' },
  { id: 'check-list', label: 'Check-List', description: 'Document checklist with verification states' }
];

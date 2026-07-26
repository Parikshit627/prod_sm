import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { miscAnnexureRoutes } from '../api-constants/routes/miscAnnexureRoutes';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Annexure Checklist Metadata
 */
export interface AnnexureChecklistMetadata {
  cattleIntimationGenId: number;
  companyGenId: string;
  createdBy: string;
  updatedBy: string;
}

/**
 * Save Cattle Annexure Checklist Request
 */
export interface SaveCattleAnnexureChecklistRequest {
  insuredName: string;
  address: string;
  contactNo: string;
  dateTimeOfLoss: string;
  investigator: string;
  officeContent: string;
  claimIntimation: boolean;
  policy: boolean;
  healthCertificate: boolean;
  insuredStatement: boolean;
  kyc: boolean;
  neft: boolean;
  bankLetter: boolean;
  claimForm: boolean;
  treatmentHistory: boolean;
  postMortemReport: boolean;
  valuationReport: boolean;
  panchnama: boolean;
  fir: boolean;
  dischargeVoucher: boolean;
  scCertificate: boolean;
  tagNo: boolean;
  photoVideoCarcass: boolean;
  relevantEvidenceDocuments: boolean;
  metaData: AnnexureChecklistMetadata;
}

/**
 * Save Cattle Annexure Checklist Response Data
 */
export interface SaveCattleAnnexureChecklistResponseData {
  cattleAnnexureChecklistGenId: number;
  insuredName: string;
  address: string;
  contactNo: string;
  dateTimeOfLoss: string;
  investigator: string;
  officeContent: string;
  claimIntimation: boolean;
  policy: boolean;
  healthCertificate: boolean;
  insuredStatement: boolean;
  kyc: boolean;
  neft: boolean;
  bankLetter: boolean;
  claimForm: boolean;
  treatmentHistory: boolean;
  postMortemReport: boolean;
  valuationReport: boolean;
  panchnama: boolean;
  fir: boolean;
  dischargeVoucher: boolean;
  scCertificate: boolean;
  tagNo: boolean;
  photoVideoCarcass: boolean;
  relevantEvidenceDocuments: boolean;
  metaData: AnnexureChecklistMetadata & {
    referenceNo: string | null;
    source: string | null;
    formVersion: string | null;
    regCode: string | null;
  };
}

/**
 * Save Cattle Annexure Checklist Response
 */
export interface SaveCattleAnnexureChecklistResponse {
  message: string;
  data: SaveCattleAnnexureChecklistResponseData;
  httpStatus: string;
  name: string | null;
}

/**
 * Get Cattle Annexure Checklist Request Params
 */
export interface GetCattleAnnexureChecklistParams {
  cattleIntimationGenId: number;
}

/**
 * Get Cattle Annexure Checklist Response
 */
export interface GetCattleAnnexureChecklistResponse {
  message: string;
  data: SaveCattleAnnexureChecklistResponseData;
  httpStatus: string;
  name: string | null;
}

// ============================================================================
// Misc Annexure Service
// ============================================================================

class MiscAnnexureService {
  private apiService: AxiosInstance;

  constructor() {
    console.log('[MiscAnnexureService] Initializing misc annexure service');
    this.apiService = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MiscAnnexureService] Misc annexure service initialized');
  }

  /**
   * Save Cattle Annexure Checklist
   * Saves the annexure checklist data for cattle insurance survey
   */
  async saveCattleAnnexureChecklist(
    request: SaveCattleAnnexureChecklistRequest
  ): Promise<SaveCattleAnnexureChecklistResponse> {
    console.log('[MiscAnnexureService] ========== SAVE CATTLE ANNEXURE CHECKLIST ==========');
    console.log('[MiscAnnexureService] Saving cattle annexure checklist with request:', request);
    console.log('[MiscAnnexureService] Cattle Intimation Gen ID:', request.metaData.cattleIntimationGenId);
    console.log('[MiscAnnexureService] Insured Name:', request.insuredName);
    console.log('[MiscAnnexureService] Contact No:', request.contactNo);
    console.log('[MiscAnnexureService] Date/Time of Loss:', request.dateTimeOfLoss);
    console.log('[MiscAnnexureService] Investigator:', request.investigator);
    
    // Log checklist items
    console.log('[MiscAnnexureService] Checklist Items:', {
      claimIntimation: request.claimIntimation,
      policy: request.policy,
      healthCertificate: request.healthCertificate,
      insuredStatement: request.insuredStatement,
      kyc: request.kyc,
      neft: request.neft,
      bankLetter: request.bankLetter,
      claimForm: request.claimForm,
      treatmentHistory: request.treatmentHistory,
      postMortemReport: request.postMortemReport,
      valuationReport: request.valuationReport,
      panchnama: request.panchnama,
      fir: request.fir,
      dischargeVoucher: request.dischargeVoucher,
      scCertificate: request.scCertificate,
      tagNo: request.tagNo,
      photoVideoCarcass: request.photoVideoCarcass,
      relevantEvidenceDocuments: request.relevantEvidenceDocuments,
    });

    const route = miscAnnexureRoutes.Save_Cattle_Annexure_Checklist;
    const url = buildMainApiUrl(route);

    console.log('[MiscAnnexureService] API URL:', url);
    console.log('[MiscAnnexureService] Request payload:', JSON.stringify(request, null, 2));

    try {
      const response: AxiosResponse<SaveCattleAnnexureChecklistResponse> = await this.apiService.post(
        url,
        request
      );

      console.log('[MiscAnnexureService] ✅ API Response:', response.data);
      console.log('[MiscAnnexureService] HTTP Status:', response.data.httpStatus);
      console.log('[MiscAnnexureService] Message:', response.data.message);
      
      if (response.data.data) {
        console.log('[MiscAnnexureService] Generated Checklist ID:', response.data.data.cattleAnnexureChecklistGenId);
      }

      console.log('[MiscAnnexureService] ========== SAVE COMPLETED ==========');
      return response.data;
    } catch (error) {
      console.error('[MiscAnnexureService] ❌ Error saving cattle annexure checklist:', error);
      
      if (axios.isAxiosError(error)) {
        console.error('[MiscAnnexureService] Axios error details:', {
          message: error.message,
          status: error.response?.status,
          data: error.response?.data,
        });
      }
      
      console.log('[MiscAnnexureService] ========== SAVE FAILED ==========');
      throw error;
    }
  }

  /**
   * Get Cattle Annexure Checklist
   * Retrieves the existing annexure checklist data for cattle insurance survey
   */
  async getCattleAnnexureChecklist(
    params: GetCattleAnnexureChecklistParams
  ): Promise<GetCattleAnnexureChecklistResponse> {
    console.log('[MiscAnnexureService] ========== GET CATTLE ANNEXURE CHECKLIST ==========');
    console.log('[MiscAnnexureService] Retrieving cattle annexure checklist with params:', params);
    console.log('[MiscAnnexureService] Cattle Intimation Gen ID:', params.cattleIntimationGenId);

    const route = miscAnnexureRoutes.Get_Cattle_Annexure_Checklist;
    console.log('[MiscAnnexureService] Route from config:', route);
    
    const baseUrl = buildMainApiUrl(route);
    console.log('[MiscAnnexureService] Base URL from buildMainApiUrl:', baseUrl);
    
    const url = `${baseUrl}?cattleIntimationGenId=${params.cattleIntimationGenId}`;

    console.log('[MiscAnnexureService] ========================================');
    console.log('[MiscAnnexureService] FINAL API URL:', url);
    console.log('[MiscAnnexureService] ========================================');
    console.log('[MiscAnnexureService] Request params:', JSON.stringify(params, null, 2));

    try {
      console.log('[MiscAnnexureService] Making GET request to:', url);
      const response: AxiosResponse<GetCattleAnnexureChecklistResponse> = await this.apiService.get(
        url
      );

      console.log('[MiscAnnexureService] ✅ API Response:', response.data);
      console.log('[MiscAnnexureService] HTTP Status:', response.data.httpStatus);
      console.log('[MiscAnnexureService] Message:', response.data.message);
      
      if (response.data.data) {
        console.log('[MiscAnnexureService] Retrieved Checklist ID:', response.data.data.cattleAnnexureChecklistGenId);
        console.log('[MiscAnnexureService] Insured Name:', response.data.data.insuredName);
        console.log('[MiscAnnexureService] Address:', response.data.data.address);
        console.log('[MiscAnnexureService] Contact No:', response.data.data.contactNo);
        console.log('[MiscAnnexureService] Date/Time of Loss:', response.data.data.dateTimeOfLoss);
        console.log('[MiscAnnexureService] Investigator:', response.data.data.investigator);
        
        // Log checklist items summary
        const checklistItems = {
          claimIntimation: response.data.data.claimIntimation,
          policy: response.data.data.policy,
          healthCertificate: response.data.data.healthCertificate,
          insuredStatement: response.data.data.insuredStatement,
          kyc: response.data.data.kyc,
          neft: response.data.data.neft,
          bankLetter: response.data.data.bankLetter,
          claimForm: response.data.data.claimForm,
          treatmentHistory: response.data.data.treatmentHistory,
          postMortemReport: response.data.data.postMortemReport,
          valuationReport: response.data.data.valuationReport,
          panchnama: response.data.data.panchnama,
          fir: response.data.data.fir,
          dischargeVoucher: response.data.data.dischargeVoucher,
          scCertificate: response.data.data.scCertificate,
          tagNo: response.data.data.tagNo,
          photoVideoCarcass: response.data.data.photoVideoCarcass,
          relevantEvidenceDocuments: response.data.data.relevantEvidenceDocuments,
        };
        console.log('[MiscAnnexureService] Checklist Items:', checklistItems);
      }

      console.log('[MiscAnnexureService] ========== GET COMPLETED ==========');
      return response.data;
    } catch (error) {
      console.error('[MiscAnnexureService] ❌ Error retrieving cattle annexure checklist:', error);
      
      if (axios.isAxiosError(error)) {
        console.error('[MiscAnnexureService] Axios error details:', {
          message: error.message,
          status: error.response?.status,
          data: error.response?.data,
        });
      }
      
      console.log('[MiscAnnexureService] ========== GET FAILED ==========');
      throw error;
    }
  }
}

// Export singleton instance
export const miscAnnexureService = new MiscAnnexureService();

console.log('[MiscAnnexureService] Misc annexure service singleton exported');
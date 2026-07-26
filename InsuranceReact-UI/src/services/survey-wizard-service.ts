/**
 * Survey Wizard Service
 * Service layer for survey wizard API calls
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl, buildDmsApiUrl, SURVEY_WIZARD_ROUTES } from '../api-constants';

/**
 * Survey Wizard API Request/Response Types
 */

// Get Survey Wizard Details Request
export interface GetSurveyWizardDetailsParams {
  companyGenId: string;
  insurenceGenId: string;
  workedByUserId: string;
}

// Damage Detail
export interface DamageDetail {
  sr: number;
  companyGenId: string;
  insurenceGenId: number;
  workedBySurveyName: string;
  workedByUserId: string;
  partsName: string;
  description: string;
  createdDtm: string;
  updatedDtm: string;
}

// Vehicle Form
export interface VehicleForm {
  sr: number;
  companyGenId: string;
  insurenceGenId: number;
  workedBySurveyName: string;
  workedByUserId: string;
  regNo: string;
  company: string;
  dor: string;
  vehicleType: string;
  regOwner: string;
  ownerSr: string;
  model: string;
  makeVariant: string;
  colour: string;
  bodyType: string;
  fuel: string;
  chassisNo: string;
  motorNo: string;
  seatingCapacity: string;
  areaOfOperation: string;
  pucc: string;
  odometer: string;
  fitnessUpto: string;
  taxUpto: string | null;
  unladenWt: string;
  ladenWt: string;
  permitValidity: string | null;
  permitAuthorization: string | null;
  remark: string;
  cubicCap: string;
  preAccident: string;
  mfgYear: number;
  createdDtm: string;
  updatedDtm: string | null;
  useOfVehicle: string | null;
  authorizationNumber: string | null;
  authorizationUpto: string | null;
  others: string | null;
  imt3: string | null;
  identificationChecked: boolean;
}

// Final Conclusion Form
export interface FinalConclusionForm {
  sr: number;
  createdDtm: string;
  updatedDtm: string;
  companyGenId: string;
  insurenceGenId: number;
  finalRemark: string;
  officerId: string;
  officerName: string;
  lessMetalParts: string;
  lessassessment: string;
  salvageCharges: string;
  averageClause: string;
  compulsoryClause: string;
  otherDeductibles: string;
  cashless: boolean;
  finalenclosures: string;
  finalObservations: string;
  finalNotes: string;
  grossLossAmount: string;
  grossLossDep: string;
  grossLossGst: string;
  labourPaintTotal: string;
  finalTotalEstimate: string;
  netLossValue: string;
  finalObservationsandFinding: string;
}

// Company Sign Details
export interface CompanySignDetails {
  signName: string | null;
  signUUID: string | null;
  fullName: string;
  licenseNumber: string;
}

// Loss Details Form
export interface LossDetailsForm {
  sr: number;
  companyGenId: string;
  insurenceGenId: number;
  workedBySurveyName: string;
  workedByUserId: string;
  dateOfLoss: string;
  timeOfloss: string;
  location: string;
  spotSurvey: string;
  causeOfLoss: string;
  reportedTo: string;
  occupancy: string;
  injury: string;
  remarksLoss: string;
  workshop: string;
  dated: string;
  estimated: string;
  cashless: string;
  amountWords: string;
  address: string;
  remark: string;
  accidentalLabourTotal: string;
  paintingLabour75percent: string;
  towingEstimateAnyToatl: string;
  paintEstimation25Percent: string;
  totalPaintAllowedCal: string;
  totalPaintTaxCal: string;
  totalLabourAmount: string;
  totalLabourGST: string;
  towingAmount: string;
  towingEstimate: string;
  towingGST: string;
  gstSummaryAllowedPart: string;
  gstSummaryGstPart: string;
  gstSummaryDepPart: string;
  dealerType: string;
  labourPart25PercentTax: string;
  dep50Percent: string;
  totalEstimated: string;
  totalReplace: string;
  totalRepair: string;
  totalPaintEstimate: string;
  totalAllowed: string;
  gstEstimated: string;
  gstReplace: string;
  gstRepair: string;
  gstPaint: string;
  gstAllowed: string;
  totalEstimate: number;
  taxPaidToggle: string;
  subtotal: number;
  gstPortion: number;
  createdDtm: string;
  updatedDtm: string;
  vehicleLoaded: string | null;
  loadedWeight: string | null;
  destination: string | null;
  origin: string | null;
}

// Policy Form
export interface PolicyForm {
  sr: number;
  companyGenId: string;
  insurenceGenId: number;
  workedBySurveyName: string;
  workedByUserId: string;
  insurer: string;
  asPerPolicy: string;
  deputationDate: string;
  claimNo: string;
  otherRefNo: string;
  underwriting: string;
  policyNo: string;
  policyFromTo: string | null;
  idv: string;
  deputingAddress: string;
  nilDep: string;
  insuredName: string;
  breakIn: string;
  address: string;
  surveyType: string | null;
  contact: string;
  email: string;
  ncb: string;
  hpa: string;
  claimSr: string;
  comment: string;
  deputingOfficeCode: string;
  policyFrom: string;
  policyTo: string;
  previousPolicy: string;
  thirdPartyPolicy: string;
  createdDtm: string;
  updatedDtm: string | null;
}

// Driver Particulars Form
export interface DriverParticularsForm {
  sr: number;
  companyGenId: string;
  insurenceGenId: number;
  workedBySurveyName: string;
  workedByUserId: string;
  dlNo: string;
  issuedOn: string;
  dlActive: string;
  driverName: string;
  dob: string;
  validUptoNt: string;
  validUptoTv: string | null;
  licenceType: string;
  endorsement: string;
  address: string;
  issuingAuthority: string;
  remarkAccident: string;
  remark: string;
  rcActive: string;
  createdDtm: string;
  updatedDtm: string;
}

// Assembly Form Item
export interface AssemblyFormItem {
  sr: number;
  companyGenId: string;
  insurenceGenId: number;
  workedBySurveyName: string;
  workedByUserId: string;
  allowed: number;
  assemblyName: string;
  assessed: number;
  billSr: string;
  depreciated: number;
  estimated: number;
  gst: string;
  hsnCode: string;
  partType: string;
  remarks: string;
  depreciation: string;
  withTaxwithTax: number;
  orderSr: number;
  createdDtm: string;
  updatedDtm: string;
}

// User Surveyor Basic Details
export interface UserSurveyorBasicDetails {
  insuranceClaimId: number;
  referenceNo: string;
  surveyType: string;
  dateOfIntimation: string;
  dateOfloss: string;
  timeOfloss: string;
  assesment: string;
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
  linkGeneratedHistory: string | null;
  vehicleType: string | null;
  type: string | null;
  insured: string | null;
  updateDate: string;
  metalDep: string;
  branchId: number;
  surveyorRegId: string | null;
  officerRegId: string | null;
  regCode: string | null;
  selfSurvey: boolean;
  assistantEmail: string;
  assignTo: string;
  remarks: string;
  linkGenerated: boolean;
  docSubmitted: boolean;
  aiPhotoMark: string | null;
  status: string;
}

// Labour Form Item
export interface LabourFormItem {
  sr: number;
  companyGenId: string;
  insurenceGenId: number;
  workedBySurveyName: string;
  workedByUserId: string;
  labourhsnCode: string;
  labourPartsName: string;
  labourEstimate: number;
  labourAllowed: number;
  labourEstimateTotal: number;
  labourAllowedTotal: number;
  labourGst: string;
  labourRemarks: string;
  paintAllowed: number;
  paintEstimate: number;
  paintGst: string;
  paintPercentage: string;
  paintRemarks: string;
  paintEstimateTotal: number;
  paintAllowedTotal: number;
  orderSr: number;
  createdDtm: string;
  updatedDtm: string;
}

// Survey Wizard Data Response
export interface SurveyWizardData {
  damageDetails: DamageDetail[];
  vehicleForm: VehicleForm;
  finalconclusionForm: FinalConclusionForm;
  companySignDetails: CompanySignDetails;
  lossDetailsForm: LossDetailsForm;
  policyForm: PolicyForm;
  driverParticularsForm: DriverParticularsForm;
  assemblyForm: AssemblyFormItem[];
  userSurveyorBasicDetails: UserSurveyorBasicDetails;
  labourForm: LabourFormItem[];
}

// Get Survey Wizard Details Response
export interface GetSurveyWizardDetailsResponse {
  message: string;
  data: SurveyWizardData;
}

/**
 * Save Survey Wizard Details - Request Types
 */

// Save Policy Form (for POST)
export interface SavePolicyForm {
  insurer: string;
  deputingOfficeCode: string;
  deputationDate: string;
  claimNo: string;
  otherRefNo: string;
  underwriting: string;
  underwritingOffice?: string;
  policyNo: string;
  idv: string;
  asPerPolicy: string;
  nilDep: string;
  insuredName: string;
  breakIn: string;
  address: string;
  contact: string;
  email: string;
  ncb: string;
  hpa: string;
  claimSr: string;
  comment: string;
  deputingAddress: string;
  policyFrom: string;
  policyTo: string;
  previousPolicy: string;
  thirdPartyPolicy: string;
}

// Save Vehicle Form (for POST)
export interface SaveVehicleForm {
  regNo: string;
  dor: string;
  vehicleType: string;
  cubicCap: string;
  preAccident: string;
  regOwner: string;
  ownerSr: string;
  model: string;
  mfgYear: number;
  company: string;
  variant?: string;
  makeVariant: string;
  colour: string;
  bodyType: string;
  fuel: string;
  chassisNo: string;
  motorNo: string;
  seatingCapacity: string;
  areaOfOperation: string;
  pucc: string;
  odometer: string;
  fitnessUpto: string;
  taxUpto: string | null;
  unladenWt: string;
  ladenWt: string;
  permitValidity: string | null;
  permitAuthorization: string | null;
  remark: string;
}

// Save Driver Particulars Form (for POST)
export interface SaveDriverParticularsForm {
  dlNo: string;
  issuedOn: string;
  dlActive: string;
  rcActive: string;
  driverName: string;
  dob: string;
  validUptoNt: string;
  validUptoTv: string;
  address: string;
  licenceType: string[];
  endorsement: string;
  issuingAuthority: string;
  remarkAccident: string;
  remark: string;
}

// Save Loss Details Form (for POST)
export interface SaveLossDetailsForm {
  dateOfLoss: string;
  timeOfloss: string;
  placeOfLoss: string;
  thirdPartyDetails: boolean;
  entrustedDate: string;
  dateOfSurvey: string;
  timeOfSurvey: string;
  policeAction: boolean;
  causeOfLoss: string;
  placeOfSurvey: string;
  isDamageRelevant: string;
  paymentInFavour: string;
  location: string;
  spotSurvey: string;
  reportedTo: string;
  occupancy: string;
  injury: string;
  remarksLoss: string;
  workshop: string;
  dealerType: string;
  dated: string;
  estimated: string;
  cashless: string;
  amountWords: string;
  address: string;
  remark: string;
  vehicleLoaded: string;
  loadedWeight: string;
  destination: string;
  origin: string;
}

// Panel Calculation (for POST)
export interface PanelCalculation {
  accidentalLabourTotal: string;
  paintingLabour75percent: string;
  towingEstimateAnyToatl: string;
  towingEstimate: string;
  paintEstimation25Percent: string;
  totalPaintAllowedCal: string;
  totalPaintTaxCal: string;
  totalLabourAmount: string;
  totalLabourGST: string;
  towingAmount: string;
  towingGST: string;
  gstSummaryAllowedPart: number;
  gstSummaryGstPart: number;
  gstSummaryDepPart: number;
  dep50Percent: number;
  labourPart25PercentTax: string;
  totalEstimated: number;
  totalReplace: number;
  totalRepair: number;
  totalPaintEstimate: number;
  totalAllowed: number;
  gstEstimated: number;
  gstReplace: number;
  gstRepair: number;
  gstPaint: number;
  gstAllowed: number;
}

// Save Assembly Form Item (for POST)
export interface SaveAssemblyFormItem {
  orderSr: number;
  sr?: number;
  hsnCode: string;
  assemblyName: string;
  partType: string;
  depreciation: string;
  gst: string;
  billSr: string;
  remarks: string;
  estimated: string;
  allowed: string;
  withTaxwithTax: string;
  depreciated: string;
  assessed: string;
}

// Save Labour Form Item (for POST)
export interface SaveLabourFormItem {
  sr?: number;
  orderSr: number;
  labourhsnCode: string;
  labourPartsName: string;
  remark: string;
  loaborEstimated: string;
  replace: string;
  repair: string;
  paintEstimate: string;
  allowed: string;
  less: string;
  comment: string;
  labGst: number;
}

// Save Damage Detail (for POST)
export interface SaveDamageDetail {
  partsName: string;
  description: string;
}

// Save Final Conclusion Form (for POST)
export interface SaveFinalConclusionForm {
  finalRemark: string;
  officerName: string;
  finalObservationsandFinding: string;
  finalObservations: string;
  officerId: string;
  finalNotes: string;
  lessMetalParts: string;
  lessassessment: string;
  salvageCharges: string;
  averageClause: string;
  compulsoryClause: string;
  otherDeductibles: string;
  cashless: boolean;
  grossLossAmount: number;
  grossLossDep: number;
  grossLossGst: number;
  labourPaintTotal: number;
  finalTotalEstimate: number;
  netLossValue: string;
  finalenclosures: string[];
}

// Save Survey Wizard Details Request Payload
export interface SaveSurveyWizardDetailsPayload {
  companyGenId: string;
  insurenceGenId: string;
  workedBySurveyName: string;
  workedByUserId: string;
  flag: number;
  policyForm: SavePolicyForm;
  vehicleForm: SaveVehicleForm;
  driverParticularsForm: SaveDriverParticularsForm;
  lossDetailsForm: SaveLossDetailsForm;
  pannelCalculation: PanelCalculation;
  assemblyForm: SaveAssemblyFormItem[];
  labourForm: SaveLabourFormItem[];
  damageDetails: SaveDamageDetail[];
  finalConclusionForm: SaveFinalConclusionForm;
}

// Save Survey Wizard Details Response
export interface SaveSurveyWizardDetailsResponse {
  message: string;
  httpStatus?: string;
  data?: any;
}

// ============================================
// ALFRESCO DMS INSERT DOCUMENT
// ============================================

/**
 * Alfresco DMS Insert Document Response
 */
export interface AlfrescoDmsInsertResponse {
  docUUID: string;
  uuid?: string; // Alternative field name
  docName?: string;
}

/**
 * Survey Wizard Service Class
 */
class SurveyWizardService {
  private axiosInstance: AxiosInstance;

  constructor() {
    console.log('[SurveyWizardService] Initializing survey wizard service');
    
    this.axiosInstance = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
    console.log('[SurveyWizardService] Survey wizard service initialized');
  }

  /**
   * Setup axios interceptors for request/response logging
   */
  private setupInterceptors() {
    console.log('[SurveyWizardService] Setting up interceptors');

    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      (config) => {
        console.log('[SurveyWizardService] Request:', {
          method: config.method?.toUpperCase(),
          url: config.url,
          params: config.params,
          data: config.data,
        });
        return config;
      },
      (error) => {
        console.error('[SurveyWizardService] Request error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => {
        console.log('[SurveyWizardService] Response:', {
          status: response.status,
          statusText: response.statusText,
          data: response.data,
        });
        return response;
      },
      (error) => {
        console.error('[SurveyWizardService] Response error:', {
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
   */
  private buildQueryString(params: Record<string, any>): string {
    console.log('[SurveyWizardService] Building query string from params:', params);
    
    const queryString = Object.entries(params)
      .filter(([_, value]) => value !== undefined && value !== null)
      .map(([key, value]) => {
        // Don't encode @ symbol, just encode other special characters
        const encodedValue = String(value).replace(/ /g, '%20');
        return `${key}=${encodedValue}`;
      })
      .join('&');
    
    console.log('[SurveyWizardService] Generated query string:', queryString);
    
    return queryString;
  }

  /**
   * API: Get Survey Wizard Details
   * GET /surveyWizad/getSurveyWizadDetails
   */
  async View_Survey_Wizard_save_Details(
    params: GetSurveyWizardDetailsParams
  ): Promise<GetSurveyWizardDetailsResponse> {
    console.log('[SurveyWizardService] View_Survey_Wizard_save_Details called with params:', params);
    
    const route = SURVEY_WIZARD_ROUTES.View_Survey_Wizard_save_Details;
    const url = buildMainApiUrl(route);
    const queryString = this.buildQueryString(params);
    const fullUrl = `${url}?${queryString}`;
    
    console.log('[SurveyWizardService] Full URL:', fullUrl);
    
    try {
      const response: AxiosResponse<GetSurveyWizardDetailsResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[SurveyWizardService] View_Survey_Wizard_save_Details success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[SurveyWizardService] View_Survey_Wizard_save_Details failed:', error);
      throw error;
    }
  }

  /**
   * API: Save Survey Wizard Details
   * POST /surveyWizad/saveSurveyWizadDetails
   */
  async Survey_Wizard_save_Details(
    payload: SaveSurveyWizardDetailsPayload
  ): Promise<SaveSurveyWizardDetailsResponse> {
    console.log('[SurveyWizardService] Survey_Wizard_save_Details called with payload:', payload);
    
    const route = SURVEY_WIZARD_ROUTES.Survey_Wizard_save_Details;
    const url = buildMainApiUrl(route);
    
    console.log('[SurveyWizardService] Full URL:', url);
    console.log('[SurveyWizardService] Payload:', JSON.stringify(payload, null, 2));
    
    try {
      const response: AxiosResponse<SaveSurveyWizardDetailsResponse> = await this.axiosInstance.post(url, payload);
      console.log('[SurveyWizardService] Survey_Wizard_save_Details success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[SurveyWizardService] Survey_Wizard_save_Details failed:', error);
      throw error;
    }
  }

  /**
   * API: Alfresco DMS Insert Document
   * POST /apache/insertDocInDMS (DMS API)
   * Uploads a PDF file blob to the Document Management System
   * 
   * @param pdfBlob - The PDF file as a Blob
   * @returns Promise<AlfrescoDmsInsertResponse> - Returns the document UUID
   */
  async alfrescoDmsInsert(pdfBlob: Blob): Promise<AlfrescoDmsInsertResponse> {
    console.log('[SurveyWizardService] alfrescoDmsInsert called');
    console.log('[SurveyWizardService] PDF Blob size:', pdfBlob.size, 'bytes');
    console.log('[SurveyWizardService] PDF Blob type:', pdfBlob.type);

    const route = SURVEY_WIZARD_ROUTES.Alfresco_DMS_Insert;
    const url = buildDmsApiUrl(route);

    console.log('[SurveyWizardService] Full DMS URL:', url);

    // Create FormData and append the file
    const formData = new FormData();
    formData.append('file', pdfBlob, 'ri-report.pdf');

    console.log('[SurveyWizardService] FormData created with file attached');

    try {
      // Create a separate axios instance for multipart/form-data
      const response: AxiosResponse<AlfrescoDmsInsertResponse> = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });

      console.log('[SurveyWizardService] ✅ alfrescoDmsInsert success:', response.data);
      console.log('[SurveyWizardService] 📄 Document UUID:', response.data.docUUID);
      
      return response.data;
    } catch (error) {
      console.error('[SurveyWizardService] ❌ alfrescoDmsInsert failed:', error);
      throw error;
    }
  }

  /**
   * API: Alfresco DMS Insert Document (From FormData)
   * POST /apache/insertDocInDMS (DMS API)
   * Uploads a file to the Document Management System using FormData
   * 
   * @param formData - FormData object containing the file
   * @returns Promise<AlfrescoDmsInsertResponse> - Returns the document UUID and docName
   */
  async uploadFileToDMS(formData: FormData): Promise<AlfrescoDmsInsertResponse> {
    console.log('[SurveyWizardService] uploadFileToDMS called');

    const route = SURVEY_WIZARD_ROUTES.Alfresco_DMS_Insert;
    const url = buildDmsApiUrl(route);

    console.log('[SurveyWizardService] Full DMS URL:', url);

    try {
      // Create a separate axios instance for multipart/form-data
      const response: AxiosResponse<AlfrescoDmsInsertResponse> = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });

      console.log('[SurveyWizardService] ✅ uploadFileToDMS success:', response.data);
      console.log('[SurveyWizardService] 📄 Document UUID:', response.data.uuid || response.data.docUUID);
      console.log('[SurveyWizardService] 📄 Document Name:', response.data.docName);
      
      return response.data;
    } catch (error) {
      console.error('[SurveyWizardService] ❌ uploadFileToDMS failed:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const surveyWizardService = new SurveyWizardService();

console.log('[SurveyWizardService] Survey wizard service exported');
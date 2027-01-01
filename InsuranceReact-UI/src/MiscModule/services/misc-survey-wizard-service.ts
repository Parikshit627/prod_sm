import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { miscSurveyWizardRoutes } from '../api-constants/routes/miscSurveyWizardRoutes';
import { CattleIntimationDetails } from './misc-intimation-service';
import { CreateTempMarineReplicaApiResponse } from '../../components/ShareWizardComponent/TempReferenceDialog';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Get Survey Wizard Data Request Params
 */
export interface GetSurveyWizardDataParams {
  referenceNo: string;
  insuranceClaimId: number;
  tabName: string; // e.g., "Intimation", "ValuationAssessment", "Conclusion", etc.
}

/**
 * Survey Wizard Data Response
 */
export interface GetSurveyWizardDataResponse {
  httpStatus: string;
  data: {
    [key: string]: any; // Dynamic data based on tab
  };
}

/**
 * Save Survey Wizard Data Request
 */
export interface SaveSurveyWizardDataRequest {
  referenceNo: string;
  insuranceClaimId: number;
  tabName: string;
  tabData: {
    [key: string]: any; // Dynamic data based on tab
  };
}

/**
 * Save Survey Wizard Data Response
 */
export interface SaveSurveyWizardDataResponse {
  httpStatus: string;
  message: string;
  data?: any;
}

/**
 * Update Tab Status Request
 */
export interface UpdateTabStatusRequest {
  referenceNo: string;
  insuranceClaimId: number;
  tabName: string;
  completed: boolean;
}

/**
 * Update Tab Status Response
 */
export interface UpdateTabStatusResponse {
  httpStatus: string;
  message: string;
}

/**
 * Tab Status Item
 */
export interface TabStatus {
  tabName: string;
  completed: boolean;
  lastUpdated?: string;
}

/**
 * Get All Tab Statuses Request Params
 */
export interface GetAllTabStatusesParams {
  referenceNo: string;
  insuranceClaimId: number;
}

/**
 * Get All Tab Statuses Response
 */
export interface GetAllTabStatusesResponse {
  httpStatus: string;
  data: TabStatus[];
}

/**
 * Additional Details for Incident
 */
export interface AdditionalDetails {
  financeBank: string;
  policyType: string;
  subjectMatter: string;
  endorsement: string;
  totalSumInsured: string;
  relevantSumInsured: string;
  lossRevealedDate: string;
  personAtLoss: string;
  witnessAtLoss: string;
  surveyLocation: string;
  representativeAtSurvey: string;
  firStatus: string;
  otherAuthority: string;
  purposeOfLivestock: string;
  numberOfLivestock: string;
}

/**
 * Livestock Cattle Detail
 */
export interface LivestockCattleDetail {
  healthCertificateDate: string;
  healthCertificateNo: string;
  valueInHealthCertificate: string;
  treatmentByDoctor: string;
  doctorName: string;
  diseaseStartOn: string;
  treatmentDetails: string;
  postMortemHeldBy: string;
  postMortemDoctorName: string;
  dateTimeDeath: string;
  postMortemHeld: string;
  identificationTagNo: string;
  identificationTagIntact: string;
  breed: string;
  age: string;
  colour: string;
  horns: string;
  marks: string;
  condition: string;
  maltster: string;
  milk2MonthBefore: string;
  milkAtDeath: string;
  valuationByDoctor: string;
  marketValueAtLoss: string;
  disposalMethod: string;
  causeOfLossByDoctor: string;
}

/**
 * Incident Metadata
 */
export interface IncidentMetadata {
  cattleIntimationGenId: number;
  createdBy: string;
}

/**
 * Incident Metadata Extended (for GET response)
 */
export interface IncidentMetadataExtended {
  cattleIntimationGenId: number;
  referenceNo: string;
  source: string | null;
  formVersion: string | null;
  companyGenId: string;
  createdBy: string;
  updatedBy: string;
  regCode: string | null;
}

/**
 * Save Incident Details Request
 */
export interface SaveIncidentDetailsRequest {
  additionalDetails: AdditionalDetails;
  livestockCattleDetail?: LivestockCattleDetail;
  metadata: IncidentMetadata;
}

/**
 * Save Incident Details Response
 */
export interface SaveIncidentDetailsResponse {
  httpStatus: string;
  message: string;
  data?: any;
}

/**
 * Get Incident Details Request Params
 */
export interface GetIncidentDetailsParams {
  cattleIntimationGenId: number;
}

/**
 * Get Incident Details Response Data
 */
export interface GetIncidentDetailsData {
  additionalDetails: AdditionalDetails & { metaData: any | null };
  livestockCattleDetail: LivestockCattleDetail & { metaData: any | null };
  metadata: IncidentMetadataExtended;
}

/**
 * Get Incident Details Response
 */
export interface GetIncidentDetailsResponse {
  message: string;
  data: GetIncidentDetailsData;
  httpStatus: string;
  name: string | null;
}

/**
 * Conclusion Disclaimers
 */
export interface ConclusionDisclaimers {
  boldDisclaimer: string;
  disclosureText: string;
  thankYouText: string;
}

/**
 * Conclusion Signature Section
 */
export interface ConclusionSignatureSection {
  signatureName: string;
  signatureSla: string;
  signatureCompany: string;
  enclosures: string;
}

/**
 * Conclusion Account Details
 */
export interface ConclusionAccountDetails {
  legalName: string;
  bankName: string;
  aadhaar: string;
  accountNumber: string;
  pan: string;
  ifsc: string;
}

/**
 * Conclusion Data
 */
export interface ConclusionData {
  observationsAndNotes: string;
  proximateCauseOfLoss: string;
  concludingRemarks: string;
  disclaimers: ConclusionDisclaimers;
  signatureSection: ConclusionSignatureSection;
  accountDetails: ConclusionAccountDetails;
}

/**
 * Conclusion Metadata
 */
export interface ConclusionMetadata {
  cattleIntimationGenId: number;
  createdBy: string;
}

/**
 * Save Conclusion Request
 */
export interface SaveConclusionRequest {
  data: ConclusionData;
  metaData: ConclusionMetadata;
}

/**
 * Save Conclusion Response
 */
export interface SaveConclusionResponse {
  httpStatus: string;
  message: string;
  data?: any;
}

/**
 * Get Conclusion Request Params
 */
export interface GetConclusionParams {
  cattleIntimationGenId: number;
}

/**
 * Get Conclusion Response Data
 */
export interface GetConclusionResponseData {
  data: ConclusionData;
  metaData: ConclusionMetadata;
}

/**
 * Get Conclusion Response
 */
export interface GetConclusionResponse {
  message: string;
  data: GetConclusionResponseData;
  httpStatus: string;
  name: string | null;
}

/**
 * LOR (List of Requirements) Requirement Item
 */
export interface LorRequirement {
  id: number;
  serialNumberLeft: number;
  requirementLeftHTML: string;
  serialNumberRight: number;
  requirementRightHTML: string;
}

/**
 * About Loss Data
 */
export interface AboutLossData {
  initialInformationHTML: string;
  assetDescriptionHTML: string;
  lorRequirements: LorRequirement[];
}

/**
 * About Loss Metadata
 */
export interface AboutLossMetadata {
  formVersion: string;
  companyGenId: string;
  cattleIntimationGenId: number;
}

/**
 * Save About Loss Request
 */
export interface SaveAboutLossRequest {
  data: AboutLossData;
  metaData: AboutLossMetadata;
}

/**
 * Save About Loss Response
 */
export interface SaveAboutLossResponse {
  httpStatus: string;
  message: string;
  data?: any;
}

/**
 * Get About Loss Details Request Params
 */
export interface GetAboutLossDetailsParams {
  cattleIntimationGenId: number;
}

/**
 * Get About Loss Details Response Data
 */
export interface GetAboutLossDetailsResponseData {
  data: AboutLossData;
  metaData: AboutLossMetadata;
}

/**
 * Get About Loss Details Response
 */
export interface GetAboutLossDetailsResponse {
  message: string;
  data: GetAboutLossDetailsResponseData;
  httpStatus: string;
  name: string | null;
}

/**
 * Report Header
 */
export interface ReportHeader {
  reportTitle: string;
  reportNumber: string;
  reportDate: string;
}

/**
 * Policy Information
 */
export interface PolicyInformation {
  policyNo: string;
  claimNo: string;
  period: string;
  sumInsured: string;
  endorsement: string;
  relevantSumInsured: string;
  proposalAssetSrNo: string;
}

/**
 * Insurance Details
 */
export interface InsuranceDetails {
  deputingOffice: string;
  deputingOfficeAddress: string;
  underwritingOffice: string;
  policyHolder: string;
  policyHolderAddress: string;
  policyType: string;
  finance: string;
  subjectMatter: string;
  claimant: string;
}

/**
 * Additional Information
 */
export interface AdditionalInformation {
  additionalBox1: string;
}

/**
 * Loss And Survey Details
 */
export interface LossAndSurveyDetails {
  lossRevealedDate: string;
  actualTimeLoss: string;
  placeLoss: string;
  personLoss: string;
  intimationReceived: string;
  surveyConducted: string;
  representativeSurvey: string;
  locationLoss: string;
  natureLoss: string;
  deputation: string;
  locationSurvey: string;
}

/**
 * Notes
 */
export interface Notes {
  notesBox1: string;
}

/**
 * About Claim Metadata
 */
export interface AboutClaimMetadata {
  companyGenId: string;
  cattleIntimationGenId: number;
}

/**
 * Save About Claim Request
 */
export interface SaveAboutClaimRequest {
  reportHeader: ReportHeader;
  policyInformation: PolicyInformation;
  insuranceDetails: InsuranceDetails;
  additionalInformation: AdditionalInformation;
  lossAndSurveyDetails: LossAndSurveyDetails;
  notes: Notes;
  metaData: AboutClaimMetadata;
}

/**
 * Save About Claim Response
 */
export interface SaveAboutClaimResponse {
  message: string;
  data: {
    reportHeader: ReportHeader;
    policyInformation: PolicyInformation;
    insuranceDetails: InsuranceDetails;
    additionalInformation: AdditionalInformation;
    lossAndSurveyDetails: LossAndSurveyDetails;
    notes: Notes;
    metaData: AboutClaimMetadata;
  };
  httpStatus: string;
  name: string | null;
}

/**
 * Get About Claim Request Params
 */
export interface GetAboutClaimParams {
  cattleIntimationGenId: number;
}

/**
 * Get About Claim Response
 */
export interface GetAboutClaimResponse {
  message: string;
  data: {
    reportHeader: ReportHeader;
    policyInformation: PolicyInformation;
    insuranceDetails: InsuranceDetails;
    additionalInformation: AdditionalInformation;
    lossAndSurveyDetails: LossAndSurveyDetails;
    notes: Notes;
    metaData: AboutClaimMetadata;
  };
  httpStatus: string;
  name: string | null;
}

/**
 * Health Certificate
 */
export interface HealthCertificate {
  date: string;
  number: string;
  value: string;
}

/**
 * Treatment History
 */
export interface TreatmentHistory {
  doctorName: string;
  diseaseStartDate: string;
  treatmentDetails: string;
}

/**
 * Postmortem Details
 */
export interface PostmortemDetails {
  postmortemBy: string;
  deathDateTime: string;
  postmortemDateTime: string;
}

/**
 * Animal Details
 */
export interface AnimalDetails {
  tagNo: string;
  tagIntact: string;
  breed: string;
  milkStatus: string;
  age: string;
  colour: string;
  horns: string;
  calving: string;
  marks: string;
  pregnancy: string;
  condition: string;
  others: string;
}

/**
 * Cause Of Death
 */
export interface CauseOfDeath {
  description: string;
}

/**
 * Valuation
 */
export interface Valuation {
  valuationAtDeath: string;
  marketValue: string;
}

/**
 * Assessment
 */
export interface Assessment {
  valueAtCommencement: string;
  valueAtCommencementNotes: string;
  marketValueAtDeath: string;
  marketValueNotes: string;
  grossLoss: string;
  grossLossNotes: string;
  deductionPTD: string;
  deductionPTDNotes: string;
  lessExcess: string;
  lessExcessNotes: string;
  netLoss: string;
  netLossNotes: string;
}

/**
 * Comments
 */
export interface Comments {
  assessmentComment: string;
}

/**
 * Cattle Assessment Metadata
 */
export interface CattleAssessmentMetadata {
  companyGenId: string;
  cattleIntimationGenId: number;
}

/**
 * Save Cattle Assessment Request
 */
export interface SaveCattleAssessmentRequest {
  healthCertificate: HealthCertificate;
  treatmentHistory: TreatmentHistory;
  postmortemDetails: PostmortemDetails;
  animalDetails: AnimalDetails;
  causeOfDeath: CauseOfDeath;
  valuation: Valuation;
  assessment: Assessment;
  comments: Comments;
  metaData: CattleAssessmentMetadata;
}

/**
 * Save Cattle Assessment Response
 */
export interface SaveCattleAssessmentResponse {
  message: string;
  data: {
    healthCertificate: HealthCertificate;
    treatmentHistory: TreatmentHistory;
    postmortemDetails: PostmortemDetails;
    animalDetails: AnimalDetails;
    causeOfDeath: CauseOfDeath;
    valuation: Valuation;
    assessment: Assessment;
    comments: Comments;
    metaData: CattleAssessmentMetadata;
  };
  httpStatus: string;
  name: string | null;
}

/**
 * Get Cattle Assessment Response
 */
export interface GetCattleAssessmentResponse {
  message: string;
  data: {
    healthCertificate: HealthCertificate;
    treatmentHistory: TreatmentHistory;
    postmortemDetails: PostmortemDetails;
    animalDetails: AnimalDetails;
    causeOfDeath: CauseOfDeath;
    valuation: Valuation;
    assessment: Assessment;
    comments: Comments;
    metaData: CattleAssessmentMetadata;
  };
  httpStatus: string;
  name: string | null;
}

/**
 * Get Cattle Assessment Request Params
 */
export interface GetCattleAssessmentParams {
  cattleIntimationGenId: number;
}

/**
 * Schedule Data
 */
export interface ScheduleData {
  scheduleRecipientAuthority: string;
  scheduleCompanyName: string;
  scheduleCompanyAddress: string;
  scheduleContent: string;
}

/**
 * Schedule Metadata
 */
export interface ScheduleMetadata {
  cattleIntimationGenId: number;
  createdBy: string;
  createdDtm?: string;
  updatedDtm?: string;
}

/**
 * Save Schedule Request
 */
export interface SaveScheduleRequest {
  data: ScheduleData;
  metaData: ScheduleMetadata;
}

/**
 * Save Schedule Response
 */
export interface SaveScheduleResponse {
  message: string;
  data: {
    data: ScheduleData;
    metaData: ScheduleMetadata;
  };
  httpStatus: string;
  name: string | null;
}

/**
 * Get Schedule Request Params
 */
export interface GetScheduleParams {
  cattleIntimationGenId: number;
}

/**
 * Get Schedule Response Data
 */
export interface GetScheduleResponseData {
  data: ScheduleData;
  metaData: ScheduleMetadata;
}

/**
 * Get Schedule Response
 */
export interface GetScheduleResponse {
  message: string;
  data: GetScheduleResponseData;
  httpStatus: string;
  name: string | null;
}

/**
 * Parameters Data (from getCattleParameters)
 */
export interface ParametersData {
  parametersContent: string;
  preValuationContent: string;
}

/**
 * Parameters Metadata (from getCattleParameters)
 */
export interface ParametersMetadata {
  cattleIntimationGenId: number;
  createdBy: string;
  updatedBy: string;
  createdDtm: string;
  updatedDtm: string;
}

/**
 * Get Cattle Parameters Request Params
 */
export interface GetCattleParametersParams {
  cattleIntimationGenId: number;
}

/**
 * Get Cattle Parameters Response Data
 */
export interface GetCattleParametersResponseData {
  data: ParametersData;
  metaData: ParametersMetadata;
}

/**
 * Get Cattle Parameters Response
 */
export interface GetCattleParametersResponse {
  message: string;
  data: GetCattleParametersResponseData;
  httpStatus: string;
  name: string | null;
}

/**
 * Save Cattle Parameters Request
 */
export interface SaveCattleParametersRequest {
  data: ParametersData;
  metaData: {
    cattleIntimationGenId: number;
    createdBy: string;
  };
}

/**
 * Save Cattle Parameters Response
 */
export interface SaveCattleParametersResponse {
  message: string;
  data: {
    data: ParametersData;
    metaData: ParametersMetadata;
  };
  httpStatus: string;
  name: string | null;
}

export interface MarineCommunicationData {
  lorRequirements: any[];
  lorRemark: string;
  communicationInsurer: string;
  preservationContent: string;
  preservationRemark: string;
  segregationContent: string;
  segregationSteps: string;
  proximateCause: string;
}

export interface MarineCommunicationMetaData {
  formVersion: string;
  companyGenId: string;
  cattleIntimationGenId: number;
}

export interface SaveMarineCommunicationRequest {
  data: MarineCommunicationData;
  metaData: MarineCommunicationMetaData;
}

export interface SaveMarineCommunicationResponse {
  httpStatus: string;
  message: string;
  data?: any;
}

export interface GetMarineCommunicationResponse {
  httpStatus: string;
  message: string;
  data: {
    data: MarineCommunicationData;
    metaData: MarineCommunicationMetaData;
  };
}

//KISHORE START
export interface ReplicateMarineRequest {
    cattleIntimationGenId: number;
    tempRefGenId: number;
    createdBy: string;
    intimation: CattleIntimationDetails;
}

export interface ReplicateMarineResponse {
  message: string;
  httpStatus: string;
  data: {
    newCattleIntimationGenId: number;
    referenceNo: string;
  };
}

export interface CreateTempMarineReplicaRequest {
  cattleIntimationGenId: number;
  createdBy: string;
}

export interface CreateTempMarineReplicaResponse {
  message: string;
  httpStatus: string;
  data: {
    tempRefGenId: number;
    parentCattleIntimationGenId: number;
    tempReferenceNo: string;
  };
}
 
export interface TempMarineReplicaItem {
  tempRefGenId: number;
  parentCattleIntimationGenId: number;
  tempReferenceNo: string;
  createdBy: string;
  createdDtm: string;
}

export interface GetTempMarineReplicaResponse {
  message: string;
  httpStatus: string;
  data: TempMarineReplicaItem[];
}
//KISHORE END
// ENGINEERING TEMPORARY REFERENCE TYPES

export interface CreateTempEngineeringReplicaRequest {
  cattleIntimationGenId: number;
  createdBy: string;
}

export interface CreateTempEngineeringReplicaResponse {
  message: string;
  httpStatus: string;
  data: {
    tempRefGenId: number;
    parentCattleIntimationGenId: number;
    tempReferenceNo: string;
  } | null;
}

export interface GetTempEngineeringReplicaResponse {
  message: string;
  httpStatus: string;
  data: TempMarineReplicaItem[];
}
// ============================================================================
// Misc Survey Wizard Service
// ============================================================================

class MiscSurveyWizardService {
  private apiService: AxiosInstance;

  constructor() {
    console.log('[MiscSurveyWizardService] Initializing misc survey wizard service');
    this.apiService = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MiscSurveyWizardService] Misc survey wizard service initialized');
  }

  /**
   * Get Survey Wizard Data
   * Fetches data for a specific tab in the survey wizard
   */
  async getSurveyWizardData(params: GetSurveyWizardDataParams): Promise<GetSurveyWizardDataResponse> {
    console.log('[MiscSurveyWizardService] Getting survey wizard data:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('referenceNo', params.referenceNo);
    queryParams.append('insuranceClaimId', params.insuranceClaimId.toString());
    queryParams.append('tabName', params.tabName);
    
    const route = miscSurveyWizardRoutes.Get_Survey_Wizard_Data;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscSurveyWizardService] Full URL:', fullUrl);
    
    const response: AxiosResponse<GetSurveyWizardDataResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscSurveyWizardService] Survey wizard data response:', response.data);
    return response.data;
  }

  /**
   * Save Survey Wizard Data
   * Saves or updates data for a specific tab in the survey wizard
   */
  async saveSurveyWizardData(request: SaveSurveyWizardDataRequest): Promise<SaveSurveyWizardDataResponse> {
    console.log('[MiscSurveyWizardService] Saving survey wizard data:', request);
    
    const route = miscSurveyWizardRoutes.Save_Survey_Wizard_Data;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscSurveyWizardService] POST URL:', url);
    
    const response: AxiosResponse<SaveSurveyWizardDataResponse> = await this.apiService.post(url, request);
    console.log('[MiscSurveyWizardService] Save survey wizard data response:', response.data);
    return response.data;
  }

  /**
   * Update Tab Status
   * Updates the completion status of a survey wizard tab
   */
  async updateTabStatus(request: UpdateTabStatusRequest): Promise<UpdateTabStatusResponse> {
    console.log('[MiscSurveyWizardService] Updating tab status:', request);
    
    const route = miscSurveyWizardRoutes.Update_Tab_Status;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscSurveyWizardService] PUT URL:', url);
    
    const response: AxiosResponse<UpdateTabStatusResponse> = await this.apiService.put(url, request);
    console.log('[MiscSurveyWizardService] Update tab status response:', response.data);
    return response.data;
  }

  /**
   * Get All Tab Statuses
   * Fetches completion status for all tabs in the survey wizard
   */
  async getAllTabStatuses(params: GetAllTabStatusesParams): Promise<GetAllTabStatusesResponse> {
    console.log('[MiscSurveyWizardService] Getting all tab statuses:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('referenceNo', params.referenceNo);
    queryParams.append('insuranceClaimId', params.insuranceClaimId.toString());
    
    const route = miscSurveyWizardRoutes.Get_All_Tab_Statuses;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscSurveyWizardService] Full URL:', fullUrl);
    
    const response: AxiosResponse<GetAllTabStatusesResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscSurveyWizardService] All tab statuses response:', response.data);
    return response.data;
  }

  /**
   * Save Incident Details
   * Saves or updates incident details
   */
  async saveIncidentDetails(request: SaveIncidentDetailsRequest): Promise<SaveIncidentDetailsResponse> {
    console.log('[MiscSurveyWizardService] Saving incident details:', request);
    
    const route = miscSurveyWizardRoutes.Save_Incident_Details;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscSurveyWizardService] POST URL:', url);
    
    const response: AxiosResponse<SaveIncidentDetailsResponse> = await this.apiService.post(url, request);
    console.log('[MiscSurveyWizardService] Save incident details response:', response.data);
    return response.data;
  }

  /**
   * Get Incident Details
   * Fetches incident details
   */
  async getIncidentDetails(params: GetIncidentDetailsParams): Promise<GetIncidentDetailsResponse> {
    console.log('[MiscSurveyWizardService] Getting incident details:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', params.cattleIntimationGenId.toString());
    
    const route = miscSurveyWizardRoutes.Get_Incident_Details;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscSurveyWizardService] Full URL:', fullUrl);
    
    const response: AxiosResponse<GetIncidentDetailsResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscSurveyWizardService] Incident details response:', response.data);

    
    return response.data;

    
  }

  /**
   * Save Conclusion
   * Saves or updates conclusion details
   */
  async saveConclusion(request: SaveConclusionRequest): Promise<SaveConclusionResponse> {
    console.log('[MiscSurveyWizardService] Saving conclusion:', request);
    
    const route = miscSurveyWizardRoutes.Save_Conclusion;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscSurveyWizardService] POST URL:', url);
    
    const response: AxiosResponse<SaveConclusionResponse> = await this.apiService.post(url, request);
    console.log('[MiscSurveyWizardService] Save conclusion response:', response.data);
    return response.data;
  }

  /**
   * Get Conclusion
   * Fetches conclusion details
   */
  async getConclusion(params: GetConclusionParams): Promise<GetConclusionResponse> {
    console.log('[MiscSurveyWizardService] Getting conclusion:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', params.cattleIntimationGenId.toString());
    
    const route = miscSurveyWizardRoutes.Get_Conclusion;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscSurveyWizardService] Full URL:', fullUrl);
    
    const response: AxiosResponse<GetConclusionResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscSurveyWizardService] Conclusion response:', response.data);
    return response.data;
  }

  /**
   * Save About Loss
   * Saves or updates about loss details
   */
  async saveAboutLoss(request: SaveAboutLossRequest): Promise<SaveAboutLossResponse> {
    console.log('[MiscSurveyWizardService] Saving about loss:', request);
    
    const route = miscSurveyWizardRoutes.Save_About_Loss;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscSurveyWizardService] POST URL:', url);
    
    const response: AxiosResponse<SaveAboutLossResponse> = await this.apiService.post(url, request);
    console.log('[MiscSurveyWizardService] Save about loss response:', response.data);
    return response.data;
  }

  /**
   * Get About Loss Details
   * Fetches about loss details
   */
  async getAboutLossDetails(params: GetAboutLossDetailsParams): Promise<GetAboutLossDetailsResponse> {
    console.log('[MiscSurveyWizardService] Getting about loss details:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', params.cattleIntimationGenId.toString());
    
    const route = miscSurveyWizardRoutes.Get_About_Loss_Details;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscSurveyWizardService] Full URL:', fullUrl);
    
    const response: AxiosResponse<GetAboutLossDetailsResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscSurveyWizardService] About loss details response:', response.data);
    return response.data;
  }

  /**
   * Save About Claim
   * Saves or updates about claim details
   */
  async saveAboutClaim(request: SaveAboutClaimRequest): Promise<SaveAboutClaimResponse> {
    console.log('[MiscSurveyWizardService] Saving about claim:', request);
    
    const route = miscSurveyWizardRoutes.Save_About_Claim;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscSurveyWizardService] POST URL:', url);
    
    const response: AxiosResponse<SaveAboutClaimResponse> = await this.apiService.post(url, request);
    console.log('[MiscSurveyWizardService] Save about claim response:', response.data);
    return response.data;
  }

  /**
   * Get About Claim
   * Fetches about claim details
   */
  async getAboutClaim(params: GetAboutClaimParams): Promise<GetAboutClaimResponse> {
    console.log('[MiscSurveyWizardService] Getting about claim:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', params.cattleIntimationGenId.toString());
    
    const route = miscSurveyWizardRoutes.Get_About_Claim;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscSurveyWizardService] Full URL:', fullUrl);
    
    const response: AxiosResponse<GetAboutClaimResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscSurveyWizardService] About claim response:', response.data);
    return response.data;
  }

  /**
   * Save Cattle Assessment
   * Saves or updates cattle assessment details
   */
  async saveCattleAssessment(request: SaveCattleAssessmentRequest): Promise<SaveCattleAssessmentResponse> {
    console.log('[MiscSurveyWizardService] Saving cattle assessment:', request);
    
    const route = miscSurveyWizardRoutes.Save_Cattle_Assessment;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscSurveyWizardService] POST URL:', url);
    
    const response: AxiosResponse<SaveCattleAssessmentResponse> = await this.apiService.post(url, request);
    console.log('[MiscSurveyWizardService] Save cattle assessment response:', response.data);
    return response.data;
  }

  /**
   * Get Cattle Assessment
   * Fetches cattle assessment details
   */
  async getCattleAssessment(params: GetCattleAssessmentParams): Promise<GetCattleAssessmentResponse> {
    console.log('[MiscSurveyWizardService] Getting cattle assessment:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', params.cattleIntimationGenId.toString());
    
    const route = miscSurveyWizardRoutes.Get_Cattle_Assessment;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscSurveyWizardService] Full URL:', fullUrl);
    
    const response: AxiosResponse<GetCattleAssessmentResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscSurveyWizardService] Cattle assessment response:', response.data);
    return response.data;
  }

  /**
   * Save Schedule
   * Saves or updates schedule details
   */
  async saveSchedule(request: SaveScheduleRequest): Promise<SaveScheduleResponse> {
    console.log('[MiscSurveyWizardService] Saving schedule:', request);
    
    const route = miscSurveyWizardRoutes.Save_Schedule;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscSurveyWizardService] POST URL:', url);
    
    const response: AxiosResponse<SaveScheduleResponse> = await this.apiService.post(url, request);
    console.log('[MiscSurveyWizardService] Save schedule response:', response.data);
    return response.data;
  }

  /**
   * Get Schedule
   * Fetches schedule details
   */
  async getSchedule(params: GetScheduleParams): Promise<GetScheduleResponse> {
    console.log('[MiscSurveyWizardService] Getting schedule:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', params.cattleIntimationGenId.toString());
    
    const route = miscSurveyWizardRoutes.Get_Schedule;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscSurveyWizardService] Full URL:', fullUrl);
    
    const response: AxiosResponse<GetScheduleResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscSurveyWizardService] Schedule response:', response.data);
    return response.data;
  }

  /**
   * Get Cattle Parameters
   * Fetches cattle parameters details
   */
  async getCattleParameters(params: GetCattleParametersParams): Promise<GetCattleParametersResponse> {
    console.log('[MiscSurveyWizardService] Getting cattle parameters:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', params.cattleIntimationGenId.toString());
    
    const route = miscSurveyWizardRoutes.Get_Cattle_Parameters;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[MiscSurveyWizardService] Full URL:', fullUrl);
    
    const response: AxiosResponse<GetCattleParametersResponse> = await this.apiService.get(fullUrl);
    console.log('[MiscSurveyWizardService] Cattle parameters response:', response.data);
    return response.data;
  }

  /**
   * Save Cattle Parameters
   * Saves or updates cattle parameters details
   */
  async saveCattleParameters(request: SaveCattleParametersRequest): Promise<SaveCattleParametersResponse> {
    console.log('[MiscSurveyWizardService] Saving cattle parameters:', request);
    
    const route = miscSurveyWizardRoutes.Save_Cattle_Parameters;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscSurveyWizardService] POST URL:', url);
    
    const response: AxiosResponse<SaveCattleParametersResponse> = await this.apiService.post(url, request);
    console.log('[MiscSurveyWizardService] Save cattle parameters response:', response.data);
    return response.data;
  }

  /**kishore start
   * Save Marine Incident Details
   * Persists the combined data grid payload into marinedb storage schema blocks
   */
  async saveMarineIncidentDetails(request: any): Promise<any> {
    console.log('[MiscSurveyWizardService] Saving Marine incident details payload:', request);
    const route = miscSurveyWizardRoutes.Save_Marine_Incident_Details;
    const url = buildMainApiUrl(route);
    
    const response: AxiosResponse<any> = await this.apiService.post(url, request);
    return response.data;
  }

  /**
   * Get Marine Incident Details
   * Pulls the matching row record configuration index from the system
   */
  async getMarineIncidentDetails(cattleIntimationGenId: number): Promise<any> {
    console.log('[MiscSurveyWizardService] Querying Marine incident details token:', cattleIntimationGenId);
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', cattleIntimationGenId.toString());
    
    const route = miscSurveyWizardRoutes.Get_Marine_Incident_Details;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    const response: AxiosResponse<any> = await this.apiService.get(fullUrl);
    return response.data;
  }

  async saveMarineAssessmentDetails(request: any): Promise<any> {
    console.log('[MiscSurveyWizardService] Saving Marine assessment details payload:', request);
    const route = miscSurveyWizardRoutes.Save_Marine_Assessment_Details;
    const url = buildMainApiUrl(route);
    
    const response: AxiosResponse<any> = await this.apiService.post(url, request);
    return response.data;
  }

  async getMarineAssessmentDetails(cattleIntimationGenId: number): Promise<any> {
    console.log('[MiscSurveyWizardService] Querying Marine assessment details token:', cattleIntimationGenId);
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', cattleIntimationGenId.toString());
    
    const route = miscSurveyWizardRoutes.Get_Marine_Assessment_Details;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    const response: AxiosResponse<any> = await this.apiService.get(fullUrl);
    return response.data;
  }

  async saveMarineAssessmentSheet(request: any): Promise<any> {
    console.log('[MiscSurveyWizardService] Saving Marine assessment sheet payload:', request);
    const route = miscSurveyWizardRoutes.Save_Marine_Assessment_Sheet;
    const url = buildMainApiUrl(route);
    
    const response: AxiosResponse<any> = await this.apiService.post(url, request);
    return response.data;
  }

  async getMarineAssessmentSheet(cattleIntimationGenId: number): Promise<any> {
    console.log('[MiscSurveyWizardService] Querying Marine assessment sheet token:', cattleIntimationGenId);
    const queryParams = new URLSearchParams();
    queryParams.append('cattleIntimationGenId', cattleIntimationGenId.toString());
    
    const route = miscSurveyWizardRoutes.Get_Marine_Assessment_Sheet;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    const response: AxiosResponse<any> = await this.apiService.get(fullUrl);
    return response.data;
  }

  async replicateMarineRequest(request: ReplicateMarineRequest): Promise<ReplicateMarineResponse> {
    console.log("[MiscSurveyWizardService] Replicating Marine Request",request);
    const route =miscSurveyWizardRoutes.Replicate_Marine_Request;
    const url = buildMainApiUrl(route);
    const response =await this.apiService.post(url, request);
    return response.data;
  }

  async replicateEngineeringRequest(request: ReplicateMarineRequest): Promise<ReplicateMarineResponse> {
  console.log("[MiscSurveyWizardService] Replicating Engineering Request", request);
  const route = miscSurveyWizardRoutes.Replicate_Engineering_Request;
  const url = buildMainApiUrl(route);
  const response = await this.apiService.post(url, request);
  return response.data;
}

  async replicateFireRequest(request: {
    intimationGenId: number;
    tempRefGenId: number;
    createdBy: string;
    intimation?: any;
  }): Promise<ReplicateMarineResponse> {
  console.log("[MiscSurveyWizardService] Replicating Fire Request", request);
  const route = miscSurveyWizardRoutes.Replicate_Fire_Request;
  const url = buildMainApiUrl(route);
  const response = await this.apiService.post(url, request);
  return response.data;
}

  async createTempMarineReplica(request: CreateTempMarineReplicaRequest): Promise<CreateTempMarineReplicaApiResponse> {
    console.log("[MiscSurveyWizardService] Creating Temporary Marine Replica",request);
    const route =miscSurveyWizardRoutes.Create_Temp_Marine_Replica;
    const url = buildMainApiUrl(route);
    const response =await this.apiService.post(url, request);
    return response.data;
  }

  async getTempMarineReplicas(
  parentCattleIntimationGenId: number
): Promise<TempMarineReplicaItem[]>  {
    console.log("[MiscSurveyWizardService] Fetching Temporary Marine References",parentCattleIntimationGenId);
    const queryParams = new URLSearchParams();
    queryParams.append("parentCattleIntimationGenId",parentCattleIntimationGenId.toString());
    const route = miscSurveyWizardRoutes.Get_Temp_Marine_Replicas;
    const baseUrl = buildMainApiUrl(route);
    const url = `${baseUrl}?${queryParams.toString()}`;
    const response =await this.apiService.get(url);
    return response.data.data;
  }
  //kishore end
  async createTempEngineeringReplica(
  request: CreateTempEngineeringReplicaRequest
): Promise<CreateTempEngineeringReplicaResponse> {

  console.log(
    "[MiscSurveyWizardService] Creating Temporary Engineering Replica",
    request
  );

  const route = miscSurveyWizardRoutes.Create_Temp_Engineering_Replica;
  const url = buildMainApiUrl(route);

  const response =
    await this.apiService.post<CreateTempEngineeringReplicaResponse>(
      url,
      request
    );

  return response.data;
}
//
async getTempEngineeringReplicas(
  parentCattleIntimationGenId: number
): Promise<TempMarineReplicaItem[]> {

  console.log(
    "[MiscSurveyWizardService] Fetching Temporary Engineering References",
    parentCattleIntimationGenId
  );

  const queryParams = new URLSearchParams();

  queryParams.append(
    "parentCattleIntimationGenId",
    parentCattleIntimationGenId.toString()
  );

  const route = miscSurveyWizardRoutes.Get_Temp_Engineering_Replicas;

  const baseUrl = buildMainApiUrl(route);

  const url = `${baseUrl}?${queryParams.toString()}`;

  const response =
    await this.apiService.get<GetTempEngineeringReplicaResponse>(url);

  return response.data.data || [];
}


  // CATTLE TEMPORARY REFERENCE METHODS

  async createTempCattleReplica(
    request: CreateTempMarineReplicaRequest
  ): Promise<CreateTempMarineReplicaApiResponse> {
    console.log(
      "[MiscSurveyWizardService] Creating Temporary Cattle Replica",
      request
    );

    const route = miscSurveyWizardRoutes.Create_Temp_Cattle_Replica;
    const url = buildMainApiUrl(route);

    const response =
      await this.apiService.post<CreateTempMarineReplicaApiResponse>(
        url,
        request
      );

    return response.data;
  }

  async getTempCattleReplicas(
    parentCattleIntimationGenId: number
  ): Promise<TempMarineReplicaItem[]> {
    console.log(
      "[MiscSurveyWizardService] Fetching Temporary Cattle References",
      parentCattleIntimationGenId
    );

    const queryParams = new URLSearchParams();

    queryParams.append(
      "parentCattleIntimationGenId",
      parentCattleIntimationGenId.toString()
    );

    const route = miscSurveyWizardRoutes.Get_Temp_Cattle_Replicas;
    const baseUrl = buildMainApiUrl(route);
    const url = `${baseUrl}?${queryParams.toString()}`;

    const response = await this.apiService.get<GetTempMarineReplicaResponse>(url);

    return response.data.data || [];
  }

  async replicateCattleRequest(
    request: ReplicateMarineRequest
  ): Promise<ReplicateMarineResponse> {
    console.log(
      "[MiscSurveyWizardService] Replicating Cattle Request",
      request
    );

    const route = miscSurveyWizardRoutes.Replicate_Cattle_Request;
    const url = buildMainApiUrl(route);

    const response = await this.apiService.post<ReplicateMarineResponse>(
      url,
      request
    );

    return response.data;
  }

  /**
 * Save Marine Communication
 */
async saveMarineCommunication(
  request: SaveMarineCommunicationRequest
): Promise<SaveMarineCommunicationResponse> {

  const route =
    miscSurveyWizardRoutes.Save_Marine_Communication;

  const url = buildMainApiUrl(route);

  const response =
    await this.apiService.post(url, request);

  return response.data;
}
/**
 * Get Marine Communication
 */
async getMarineCommunication(
  cattleIntimationGenId: number
): Promise<GetMarineCommunicationResponse> {

  const queryParams = new URLSearchParams();

  queryParams.append(
    'cattleIntimationGenId',
    cattleIntimationGenId.toString()
  );

  const route =
    miscSurveyWizardRoutes.Get_Marine_Communication;

  const baseUrl = buildMainApiUrl(route);

  const url =
    `${baseUrl}?${queryParams.toString()}`;

  const response =
    await this.apiService.get(url);

  return response.data;
}
}

export const miscSurveyWizardService = new MiscSurveyWizardService();
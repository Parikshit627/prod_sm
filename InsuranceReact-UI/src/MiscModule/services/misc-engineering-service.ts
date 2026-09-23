import axios, { AxiosInstance } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { miscEngineeringRoutes } from '../api-constants/routes/miscEngineeringRoutes';

// ============================================================================
// TYPES & INTERFACES FOR ENGINEERING ESR
// ============================================================================
export interface EngineeringEsrItem {
  id?: number;
  row: number;
  batchSerial: string;
  productName: string;
  packingType: string;
  qtyDispatch: number;
  qtyReceived: number;
  shortQty: number;
  natureOfLoss: string;
}

export interface EngineeringEsrData {
  esrNo: string;
  insurer: string;
  insured: string;
  manufacturer: string;
  asset: string;
  model: string;
  sumInsured: number;
  purchasePrice: number;
  policyNo: string;
  validity: string;
  plateNo: string;
  otherId: string;
  mb: boolean;
  cpm: boolean;
  eei: boolean;
  car: boolean;
  otherPolicyType: boolean;
  repaired: boolean;
  totalLoss: boolean;
  reConditioned: boolean;
  cannibalised: boolean;
  underWarranty: boolean;
  amc: boolean;
  peril: string;
  natureOfDamage: string;
  recoveryRight: string;
  piConducted: string;
  criticalMachine: string;
  installedOn: string;
  dateOfLoss: string;
  anySpot: string;
  inOperation: string;
  witness: string;
  intimatedOn: string;
  anyDelay: string;
  reinstatement: string;
  damageComment: string;
  invoiceNo: string;
  invoiceDate: string;
  invoiceValue: number;
  multipleInvoice: boolean;
  invoiceDoc: boolean;
  farDoc: boolean;
  enggReportDoc: boolean;
  amcServiceDoc: boolean;
  logDoc: boolean;
  firDoc: boolean;
  oemReportDoc: boolean;
  repairEstDoc: boolean;
  testReportDoc: boolean;
  estRepairCost: string;
  temporaryRepair: string;
  otherCharges: string;
  dateOfInspection: string;
  placeOfInspection: string;
  surveyorComment: string;
  surveyInspectionBy: string;
  phone1: string;
  representative: string;
  phone2: string;
  surveyorSignature: string;
  representativeSignature: string;
  overallRemarks?: string;
  representativePhoto: string;
  items: EngineeringEsrItem[];
  metadata?: {
    cattleIntimationGenId: number;
    referenceNo: string;
    companyGenId: string;
    createdBy?: string;
    updatedBy?: string | null;
    source?: string;
    formVersion?: string;
  };
}

// ============================================================================
// TYPES & INTERFACES FOR ENGINEERING LOSS ASSESSMENT
// ============================================================================
export interface EngineeringAssessmentModel {
  // Left Side (Policy & Item Details)
  cost?: number;
  insurance?: number;
  freight?: number;
  freightOthers?: number;
  cif?: number;
  averagePercent?: number;

  lossTypeSelect?: string;
  excessBaseSelect?: string;
  excessPercent?: number;
  excessAmount?: number;
  minimumExcess?: number;
  assessmentNotes?: string;

  // Right Side (Loss Assessment & Deductions)
  grossLoss?: number;
  depMethod?: string;
  valuationLossInput?: number;

  salvageMethod?: string;
  salvage?: number;

  lossMinMethod?: string;
  charges?: number;

  subtotal?: number;

  averageClauseSelect?: string;
  averageClauseDeduction?: number;

  excessDeduction?: number;

  otherDeductionType?: string;
  otherDeductible?: number;

  netAssessment?: number;
  amountInWords?: string;

  metaData?: {
    cattleIntimationGenId: number;
    companyGenId: string;
    formVersion?: string;
    referenceNo: string;
    createdBy?: string;
    updatedBy?: string;
  };
}

export interface EngineeringAssessmentSheetModel {
  cattleIntimationGenId: number;
  referenceNo: string;
  companyGenId: string;
  tabName?: string;
  tabData?: any; // JSON spreadsheet state
  assessmentPanel?: EngineeringAssessmentModel;
  createdBy?: string;
  updatedBy?: string;
}

// ============================================================================
// TYPES & INTERFACES FOR ENGINEERING FIELD SURVEY (BASIC + ADVANCED)
// ============================================================================
export interface EngineeringFieldSurveyData {
  metaData?: {
    cattleIntimationGenId: number;
    referenceNo: string;
    companyGenId: string;
    createdBy?: string;
    updatedBy?: string | null;
    source?: string;
    formVersion?: string;
    createdDtm?: string;
    updatedDtm?: string;
  };

  // 1. Policy, Sum Insured & Compliance (17)
  sumInsuredPolicy?: string;
  affectedItemSumInsured?: string;
  listEndorsementFar?: string;
  assetNumberSchedule?: string;
  namePlateDetail?: string;
  reinstatementValue?: string;
  currentValueItem?: string;
  otherInsuranceDetail?: string;
  purchaseInvoiceAvailable?: string;
  billedBy?: string;
  billedTo?: string;
  billNumberDateValueTaxTotal?: string;
  installationDetail?: string;
  maintenanceAgreementAmc?: string;
  mfgGuaranteeWarranty?: string;
  operatorCompetenceConfirmed?: string;
  priorRepairHistory?: string;

  // 2. Incident & Loss Narrative (16)
  dateOfLoss?: string;
  exactPlaceOfLoss?: string;
  spotSurveyPhotosTaken?: string;
  perilOfIncidentNarrated?: string;
  nameOfPersonOperating?: string;
  contactDetailsOperator?: string;
  relationshipWithInsured?: string;
  briefParticularsAccidentLoss?: string;
  nameOfWitness?: string;
  contactDetailsWitness?: string;
  informedToAnyAuthority?: string;
  reasonForNotReporting?: string;
  typeOfAuthority?: string;
  nameOfAuthority?: string;
  reportNumberIssued?: string;
  dateOfReport?: string;

  // 3. Repair Execution & Cost (12)
  repairInvoiceNoDateAmountTaxTotal?: string;
  estimatedLossAmountRs?: string;
  serviceEngineerReportAvailable?: string;
  costOfReplacementSameSpec?: string;
  identityNameRepairerWorkshop?: string;
  repairCarriedOutInHouse?: string;
  stockInvoiceIfInHouse?: string;
  nameOfExternalRepairer?: string;
  addressContactRepairer?: string;
  temporaryRepairStabilization?: string;
  salvageItemsIdentified?: string;
  debrisClearanceDetails?: string;

  // 4. Affected Equipment Profile (5)
  descriptionOfMachineEquipment?: string;
  manufacturerDetails?: string;
  yearOfManufacturing?: string;
  machineSerialNo?: string;
  dateOfLastMaintenance?: string;

  // 5. Historical Repairs & Losses (8)
  priorRepairDate?: string;
  priorRepairNature?: string;
  priorRepairPartAffected?: string;
  priorRepairCost?: string;
  previousLossDate?: string;
  previousLossDescription?: string;
  previousLossValue?: string;
  previousLossInsurerName?: string;

  // 6. Ownership, Interests & Disclosures (7)
  willingToDiscloseOtherInterest?: string;
  insuredSoleOwner?: string;
  nameOfEntityOtherInterest?: string;
  natureOfInterestHeld?: string;
  addressMobileInterestedParty?: string;
  willingToProvideOtherInfo?: string;
  specificsOfOtherInformation?: string;

  // 7. Technical Data & Measurements (9)
  commissioningDateDrawings?: string;
  oemTechnicalReportOnCause?: string;
  sparePartsAvailability?: string;
  calibrationTestCertificates?: string;
  vibrationAlignmentReadings?: string;
  pressureTemperatureReadings?: string;
  electricalMeasurements?: string;
  fluidOilAnalysisResults?: string;
  nonDestructiveTestResults?: string;

  // 8. Liability & Evidence Chain (6)
  thirdPartyDetailsContact?: string;
  thirdPartyWitnessStatement?: string;
  policeRegulatoryRef?: string;
  subrogationIntentRecoveryAmount?: string;
  indexedChecklistOfDocuments?: string;
  chainOfCustodyLogForSamples?: string;

  // 9. Cost Analysis, Fraud & Lab Tests (18)
  repairCostBreakdown?: string;
  replacementCostNewSameSpec?: string;
  depreciationApplied?: string;
  salvageValueDeduction?: string;
  additionalCosts?: string;
  downtimeConsequentialLoss?: string;
  repairVsReplaceRecommendation?: string;
  inconsistenciesStatementsVsEvidence?: string;
  lateNotificationDelay?: string;
  overValuationOfQuotes?: string;
  concealedPriorDamageRepair?: string;
  relatedPartyInvolvement?: string;
  missingMaintenanceRecords?: string;
  metallurgicalFractography?: string;
  chemicalOilDga?: string;
  electricalDiagnosticsHipot?: string;
  vibrationSpectrum?: string;
  accelerantResidueTest?: string;

  ramarkAndFindingOne?: string;
ramarkAndFindingTwo?: string;
ramarkAndFindingThree?: string;
ramarkAndFindingFour?: string;
ramarkAndFindingFive?: string;
ramarkAndFindingSix?: string;
ramarkAndFindingSeven?: string;
ramarkAndFindingEight?: string;
ramarkAndFindingNine?: string;
}

// ============================================================================
// MISC ENGINEERING SERVICE CLASS
// ============================================================================
class MiscEngineeringService {
  private apiService: AxiosInstance;

  constructor() {
    this.apiService = axios.create({
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // --------------------------------------------------------------------------
  // ESR ENDPOINTS
  // --------------------------------------------------------------------------
  async getEngineeringEsrDetails(cattleIntimationGenId: number): Promise<{ httpStatus: string; data: EngineeringEsrData; message: string }> {
    const url = `${buildMainApiUrl(miscEngineeringRoutes.Get_Engineering_Esr_Details)}?cattleIntimationGenId=${cattleIntimationGenId}`;
    const response = await this.apiService.get(url);
    return response.data;
  }

  async saveEngineeringEsrDetails(payload: EngineeringEsrData): Promise<{ httpStatus: string; message: string; data?: any }> {
    const url = buildMainApiUrl(miscEngineeringRoutes.Save_Engineering_Esr_Details);
    const response = await this.apiService.post(url, payload);
    return response.data;
  }

  // --------------------------------------------------------------------------
  // 1. GET ENGINEERING ASSESSMENT DETAILS (Calculator Panel)
  // --------------------------------------------------------------------------
  async getEngineeringAssessmentDetails(cattleIntimationGenId: number): Promise<{ httpStatus: string; data: EngineeringAssessmentModel; message: string }> {
    const url = `${buildMainApiUrl(miscEngineeringRoutes.Get_Engineering_Assessment_Details)}?cattleIntimationGenId=${cattleIntimationGenId}`;
    const response = await this.apiService.get(url);
    return response.data;
  }

  // --------------------------------------------------------------------------
  // 2. SAVE ENGINEERING ASSESSMENT DETAILS (Calculator Panel)
  // --------------------------------------------------------------------------
  async saveEngineeringAssessmentDetails(payload: EngineeringAssessmentModel): Promise<{ httpStatus: string; message: string; data?: any }> {
    const url = buildMainApiUrl(miscEngineeringRoutes.Save_Engineering_Assessment_Details);
    const response = await this.apiService.post(url, payload);
    return response.data;
  }

  // --------------------------------------------------------------------------
  // 3. GET ENGINEERING ASSESSMENT SHEET (Spreadsheet + Panel)
  // --------------------------------------------------------------------------
  async getEngineeringAssessmentSheet(cattleIntimationGenId: number): Promise<{ httpStatus: string; data: EngineeringAssessmentSheetModel; message: string }> {
    const url = `${buildMainApiUrl(miscEngineeringRoutes.Get_Engineering_Assessment_Sheet)}?cattleIntimationGenId=${cattleIntimationGenId}`;
    const response = await this.apiService.get(url);
    return response.data;
  }

  // --------------------------------------------------------------------------
  // 4. SAVE ENGINEERING ASSESSMENT SHEET (Spreadsheet + Panel)
  // --------------------------------------------------------------------------
  async saveEngineeringAssessmentSheet(payload: EngineeringAssessmentSheetModel): Promise<{ httpStatus: string; message: string; data?: any }> {
    const url = buildMainApiUrl(miscEngineeringRoutes.Save_Engineering_Assessment_Sheet);
    const response = await this.apiService.post(url, payload);
    return response.data;
  }

  // --------------------------------------------------------------------------
  // FIELD SURVEY (BASIC + ADVANCED) ENDPOINTS
  // --------------------------------------------------------------------------
  async getEngineeringFieldSurveyDetails(cattleIntimationGenId: number ): Promise<{ httpStatus: string; data: EngineeringFieldSurveyData; message: string }> {
    const url = `${buildMainApiUrl(miscEngineeringRoutes.Get_Engineering_Field_Survey_Details)}?cattleIntimationGenId=${cattleIntimationGenId}`;
    const response = await this.apiService.get(url);
    return response.data;
  }

  async saveEngineeringFieldSurveyDetails( payload: EngineeringFieldSurveyData): Promise<{ httpStatus: string; message: string; data?: any }> {
    const url = buildMainApiUrl(miscEngineeringRoutes.Save_Engineering_Field_Survey_Details);
    const response = await this.apiService.post(url, payload);
    return response.data;
  }
}

export const miscEngineeringService = new MiscEngineeringService();
export interface FireCaseModel {
  id?: number;
  intimationGenId: number;
  referenceNo?: string;
  companyGenId?: string;
  claimRefNo?: string;
  insuredName?: string;
  policyNo?: string;
  sumInsured?: number | string;
  occupancy?: string;
  perilDeclared?: string;
  policyForm?: string;
  primaryPeril?: string;
  secondaryPeril?: string;
  dateOfLoss?: string;
  dateOfIntimation?: string;
  stage?: 'basic' | 'advanced' | string;
  status?: string;
  submitted?: boolean;
  interviewMode?: boolean;
  manualOverride?: boolean;
  completionPercent?: number;
  assignedSurveyorId?: string;
  version?: number;
  answers?: Record<string, any>;
  checklists?: Record<string, any>;
  dynRows?: Record<string, any>;
}

export interface FireAnswerEntry {
  fieldId: string;
  label?: string;
  valueText?: string;
  valueJson?: string;
  sectionKey?: string;
  checklist?: boolean;
  dynamicRow?: boolean;
}

export interface FireAnswerUpsertRequest {
  caseId?: number;
  intimationGenId?: number;
  answeredVia?: string;
  answeredBy?: string;
  stage?: string;
  submitted?: boolean;
  interviewMode?: boolean;
  manualOverride?: boolean;
  completionPercent?: number;
  primaryPeril?: string;
  secondaryPeril?: string;
  policyForm?: string;
  answers: FireAnswerEntry[];
}

export interface FireActivityEntry {
  id: number;
  caseId: number;
  actorId?: string;
  action?: string;
  fieldId?: string;
  oldValue?: string;
  newValue?: string;
  occurredAt?: string;
}

export interface FireFieldSurveyDetails {
  fireFieldSurveyGenId?: number;
  intimationGenId?: number;
  referenceNo?: string;
  companyGenId?: string;
  applicable?: boolean;
  payload?: Record<string, any>;
}

export interface FireAssessmentSheetTab {
  tabName: string;
  tabData?: any;
  summary?: Record<string, any>;
}

export interface FireAssessmentModel {
  intimationGenId: number;
  referenceNo?: string;
  companyGenId?: string;
  formVersion?: string;
  grossLossBuilding?: number;
  grossLossPlant?: number;
  grossLossStock?: number;
  grossLossContents?: number;
  grossLossOthers?: number;
  depreciationBuilding?: number;
  depreciationPlant?: number;
  depreciationContents?: number;
  salvageBuilding?: number;
  salvagePlant?: number;
  salvageStock?: number;
  salvageContents?: number;
  totalGrossLoss?: number;
  totalDepreciation?: number;
  totalSalvage?: number;
  netLossBeforeDeductions?: number;
  professionalFees?: number;
  debrisRemoval?: number;
  temporaryRepairs?: number;
  otherAdditions?: number;
  policyExcess?: number;
  averageClauseDeduction?: number;
  otherDeductions?: number;
  netAssessment?: number;
  amountInWords?: string;
  claimedAmount?: number;
  assessedValue?: number;
  sumInsured?: number;
  averageClauseOverride?: boolean;
  overrideReason?: string;
  manualOverride?: boolean;
  assessmentNotes?: string;
  basisOfAssessment?: string;
  createdBy?: string;
  updatedBy?: string;
  sheets?: FireAssessmentSheetTab[];
}

export interface FireConclusionModel {
  intimationGenId: number;
  referenceNo?: string;
  companyGenId?: string;
  formVersion?: string;
  causeClassification?: string;
  causeOfLoss?: string;
  liabilityOpinion?: string;
  liabilityReasons?: string;
  salvageRecommendation?: string;
  subrogation?: string;
  policyCompliance?: string;
  recommendations?: string;
  overallRemarks?: string;
  surveyorComment?: string;
  declaration?: string;
  netAssessment?: number;
  amountInWords?: string;
  place?: string;
  reportDate?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface FireReadinessSection {
  key: string;
  label: string;
  saved: boolean;
  missing: string[];
}

export interface FireReadinessModel {
  canGenerateDraft: boolean;
  canGenerateFinal: boolean;
  caseStatus?: string;
  sections: FireReadinessSection[];
}

export interface FireReportRequest {
  intimationGenId: number;
  companyGenId?: string;
  mode: 'draft' | 'final';
  includePhotos?: boolean;
  includeDocuments?: boolean;
  reportDate?: string;
  surveyorName?: string;
  surveyorLicense?: string;
  section?: string;
}

export interface FireReportResponse {
  docUuid?: string;
  docName?: string;
  pageCount?: number;
  generatedAt?: string;
  mode?: string;
  documentId?: number;
}

export interface FireReportLatest {
  documentId?: number;
  docUuid?: string;
  docName?: string;
  generatedAt?: string;
  base64Data?: string;
  uploadType?: string;
}

export interface FireApiResponse<T = any> {
  httpStatus: string;
  message: string;
  data?: T;
  name?: string | null;
}

export interface FireAnnexureModel {
  documents: Array<{ name: string; status: string; remarks?: string }>;
  captions?: Array<{ uuid?: string; caption: string; category?: string; date?: string }>;
  otherDocuments?: string;
}


/**
 * Preliminary Stage Helper Functions
 * 
 * This file contains helper functions for handling API payloads and data transformations
 * for different tabs in the Preliminary Stage workflow:
 * - About Claim
 * - About Policy
 * - About Loss
 * - Communication
 * 
 * Each tab has:
 * 1. A function to transform GET API response to field data format
 * 2. A function to build SAVE API payload from form data
 */

import type { SaveCattleAboutPolicyRequest } from '../services/misc-preliminary-service';

// ==================== TYPE DEFINITIONS ====================

/**
 * About Policy - Field Data Type
 * Represents the field data structure used in the About Policy form
 */
export interface AboutPolicyFieldData {
  'policy-number': string;
  'active-status': string;
  'close-proximity': string;
  'vb-64': string;
  'insurer-name': string;
  'insurer-address': string;
  'insured-name-policy': string;
  'insured-address-policy': string;
  'type-of-policy': string;
  'location-in-policy': string;
  'type-of-policy-g': string;
  'any-other-policy': string;
  'asset-in-proposal': string;
  'identification': string;
  'additional-description': string;
  'total-sum-insured': string;
  'relevant-si-asset': string;
  'under-insurance': string;
  'policy-coverage': string;
  'express-clause': string;
  'excess-clause': string;
  'latitude': string;
  'longitude': string;
  'property-address': string;
  'north-description': string;
  'west-description': string;
  'east-description': string;
  'south-description': string;
  "policy-checked-statement"?: string;
  "security-arrangement-statement"?: string;
}

/**
 * About Policy - API Response Data Type
 * Represents the data structure returned by the GET API
 */
export interface AboutPolicyApiData {
  headerSection?: {
    policyNumber?: string;
    activeStatus?: string;
    closeProximity?: string;
    vb64?: string;
  };
  insurancePolicyParticulars?: {
    insurerName?: string;
    insurerAddress?: string;
    insuredNamePolicy?: string;
    insuredAddressPolicy?: string;
    typeOfPolicy?: string;
    locationInPolicy?: string;
    typeOfPolicyG?: string;
    anyOtherPolicy?: string;
  };
  subjectMatterDetails?: {
    assetInProposal?: string;
    identification?: string;
    additionalDescription?: string;
    totalSumInsured?: string;
    relevantSiAsset?: string;
    underInsurance?: string;
  };
  coverageAndClauses?: {
    policyCoverage?: string;
    expressClause?: string;
    excessClause?: string;
  };
  locationOfProperty?: {
    latitude?: string;
    longitude?: string;
    propertyAddress?: string;
    northDescription?: string;
    westDescription?: string;
    eastDescription?: string;
    southDescription?: string;
  };
}

// ==================== ABOUT POLICY TAB ====================

/**
 * Transform About Policy GET API Response to Field Data Format
 * 
 * Converts the API response structure to the field data format
 * expected by the AboutPolicyPageNew component
 * 
 * @param apiData - The data object from the API response
 * @returns Transformed field data object
 */
export function transformAboutPolicyApiResponseToFieldData(
  apiData: AboutPolicyApiData
): Partial<AboutPolicyFieldData> {
  console.log('[preliminaryStageHelpers] Transforming About Policy API response to field data...');
  console.log('[preliminaryStageHelpers] Input API data:', apiData);

  const transformedData: Partial<AboutPolicyFieldData> = {
    // Header Section
    'policy-number': apiData.headerSection?.policyNumber || '',
    'active-status': apiData.headerSection?.activeStatus || 'tocheck',
    'close-proximity': apiData.headerSection?.closeProximity || 'tocheck',
    'vb-64': apiData.headerSection?.vb64 || 'tocheck',

    // Insurance Policy Particulars
    'insurer-name': apiData.insurancePolicyParticulars?.insurerName || '',
    'insurer-address': apiData.insurancePolicyParticulars?.insurerAddress || '',
    'insured-name-policy': apiData.insurancePolicyParticulars?.insuredNamePolicy || '',
    'insured-address-policy': apiData.insurancePolicyParticulars?.insuredAddressPolicy || '',
    'type-of-policy': apiData.insurancePolicyParticulars?.typeOfPolicy || '',
    'location-in-policy': apiData.insurancePolicyParticulars?.locationInPolicy || '',
    'type-of-policy-g': apiData.insurancePolicyParticulars?.typeOfPolicyG || '',
    'any-other-policy': apiData.insurancePolicyParticulars?.anyOtherPolicy || '',

    // Subject Matter Details
    'asset-in-proposal': apiData.subjectMatterDetails?.assetInProposal || '',
    'identification': apiData.subjectMatterDetails?.identification || '',
    'additional-description': apiData.subjectMatterDetails?.additionalDescription || '',
    'total-sum-insured': apiData.subjectMatterDetails?.totalSumInsured || '',
    'relevant-si-asset': apiData.subjectMatterDetails?.relevantSiAsset || '',
    'under-insurance': apiData.subjectMatterDetails?.underInsurance || '',

    // Coverage and Clauses
    'policy-coverage': apiData.coverageAndClauses?.policyCoverage || '',
    'express-clause': apiData.coverageAndClauses?.expressClause || '',
    'excess-clause': apiData.coverageAndClauses?.excessClause || '',

    // Location of Property
    'latitude': apiData.locationOfProperty?.latitude || '',
    'longitude': apiData.locationOfProperty?.longitude || '',
    'property-address': apiData.locationOfProperty?.propertyAddress || '',
    'north-description': apiData.locationOfProperty?.northDescription || '',
    'west-description': apiData.locationOfProperty?.westDescription || '',
    'east-description': apiData.locationOfProperty?.eastDescription || '',
    'south-description': apiData.locationOfProperty?.southDescription || '',
  };

  console.log('[preliminaryStageHelpers] Transformed field data:', transformedData);

  return transformedData;
}

/**
 * Build About Policy SAVE API Request
 * 
 * Constructs the complete API request payload for saving About Policy data
 * including metadata with companyGenId and cattleIntimationGenId
 * 
 * @param aboutPolicyFormData - Form data from AboutPolicyPageNew component
 * @param companyGenId - Company ID from localStorage
 * @param cattleIntimationGenId - Cattle Intimation ID from URL parameter
 * @returns Complete API request payload
 */
export function buildAboutPolicySaveRequest(
  aboutPolicyFormData: any,
  companyGenId: string,
  cattleIntimationGenId: number
): SaveCattleAboutPolicyRequest {
  console.log('[preliminaryStageHelpers] Building About Policy SAVE API request...');
  console.log('[preliminaryStageHelpers] Form data:', aboutPolicyFormData);
  console.log('[preliminaryStageHelpers] Company Gen ID:', companyGenId);
  console.log('[preliminaryStageHelpers] Cattle Intimation Gen ID:', cattleIntimationGenId);

  const saveRequest: SaveCattleAboutPolicyRequest = {
    data: aboutPolicyFormData.data,
    metadata: {
      ...aboutPolicyFormData.metadata,
      companyGenId: companyGenId,
      cattleIntimationGenId: cattleIntimationGenId,
    }
  };

  console.log('[preliminaryStageHelpers] Complete API request payload:', saveRequest);

  return saveRequest;
}

// ==================== ABOUT CLAIM TAB ====================

/**
 * Transform About Claim API response to field data format
 * Maps API response fields to the form field IDs used in AboutClaimPage
 */
export function transformAboutClaimApiResponseToFieldData(apiData: any): Partial<any> {
  console.log('[preliminaryStageHelpers] Transforming About Claim API response to field data');
  console.log('[preliminaryStageHelpers] API data:', apiData);

  const fieldData: any = {};

  // Report Header
  if (apiData.reportHeader) {
    fieldData['report-title'] = apiData.reportHeader.reportTitle || '';
    // reportNumber and reportDate are not in the form
  }

  // Policy Information
  if (apiData.policyInformation) {
    fieldData['policy-no'] = apiData.policyInformation.policyNo || '';
    fieldData['claim-no'] = apiData.policyInformation.claimNo || '';
    fieldData['period'] = apiData.policyInformation.period || '';
    fieldData['sum-insured'] = apiData.policyInformation.sumInsured || '';
    fieldData['endorsement'] = apiData.policyInformation.endorsement || '';
    fieldData['relevant-si'] = apiData.policyInformation.relevantSumInsured || '';
  }

  // Insurance Details
  if (apiData.insuranceDetails) {
    fieldData['deputing-office'] = apiData.insuranceDetails.deputingOffice || '';
    fieldData['deputing-office-address'] = apiData.insuranceDetails.deputingOfficeAddress || '';
    fieldData['underwriting-office'] = apiData.insuranceDetails.underwritingOffice || '';
    fieldData['policy-holder'] = apiData.insuranceDetails.policyHolder || '';
    fieldData['policy-holder-address'] = apiData.insuranceDetails.policyHolderAddress || '';
    fieldData['policy-type'] = apiData.insuranceDetails.policyType || '';
    fieldData['finance'] = apiData.insuranceDetails.finance || '';
    fieldData['subject-matter'] = apiData.insuranceDetails.subjectMatter || '';
    fieldData['claimant'] = apiData.insuranceDetails.claimant || '';
  }

  // Additional Information
  if (apiData.additionalInformation) {
    fieldData['additional-box-1'] = apiData.additionalInformation.additionalBox1 || '';
  }

  // Loss And Survey Details
  if (apiData.lossAndSurveyDetails) {
    fieldData['loss-revealed-date'] = apiData.lossAndSurveyDetails.lossRevealedDate || '';
    fieldData['actual-time-loss'] = apiData.lossAndSurveyDetails.actualTimeLoss || '';
    fieldData['place-loss'] = apiData.lossAndSurveyDetails.placeLoss || '';
    fieldData['person-loss'] = apiData.lossAndSurveyDetails.personLoss || '';
    fieldData['intimation-received'] = apiData.lossAndSurveyDetails.intimationReceived || '';
    fieldData['survey-conducted'] = apiData.lossAndSurveyDetails.surveyConducted || '';
    fieldData['representative-survey'] = apiData.lossAndSurveyDetails.representativeSurvey || '';
    fieldData['location-loss'] = apiData.lossAndSurveyDetails.locationLoss || '';
    fieldData['nature-loss'] = apiData.lossAndSurveyDetails.natureLoss || '';

     fieldData['deputation'] =  //abhi 
    apiData.lossAndSurveyDetails.deputation || '';

  fieldData['location-survey'] =
    apiData.lossAndSurveyDetails.locationSurvey || '';
  }

  // Notes
  if (apiData.notes) {
    fieldData['notes-box-1'] = apiData.notes.notesBox1 || '';
  }

  console.log('[preliminaryStageHelpers] Transformed field data:', fieldData);

  return fieldData;
}

//kishore start

export function transformMarineAboutPolicyApiResponseToFieldData(apiData: any) {
  return {
    "policy-number": apiData.headerSection?.policyNumber || "",
    "active-status": apiData.headerSection?.activeStatus || "",
    "close-proximity": apiData.headerSection?.closeProximity || "",
    "vb-64": apiData.headerSection?.vb64 || "",

    "marine-policy-type":
      apiData.insurancePolicyParticulars?.marinePolicyType || "",

    "policy-period-from":
      apiData.insurancePolicyParticulars?.policyPeriodFrom || "",

    "total-sum-insured":
      apiData.insurancePolicyParticulars?.totalSumInsured || "",

    "relevant-si":
      apiData.insurancePolicyParticulars?.relevantSi || "Relevant [SI] = [CIF] + 10%",

    "limit-per-transit":
      apiData.insurancePolicyParticulars?.limitPerTransit || "",

    "limit-per-location":
      apiData.insurancePolicyParticulars?.limitPerLocation || "",

    "declaration-doc-details":
      apiData.subjectMatterDetails?.declarationDocDetails || "",

    "nature-of-goods":
      apiData.subjectMatterDetails?.natureOfGoods || "",

    "value-of-goods":
      apiData.subjectMatterDetails?.valueOfGoods || "",

    "declaration-value-of-goods":
      apiData.subjectMatterDetails?.declarationValueOfGoods || "Or (As per Declaration)",

    "identification-mark":
      apiData.subjectMatterDetails?.identificationMark || "",

    "declaration-identification-mark":
      apiData.subjectMatterDetails?.declarationIdentificationMark || "Or (As per Declaration)",

    "marine-other-details":
      apiData.subjectMatterDetails?.marineOtherDetails || "",

    "declaration-other-details":
      apiData.subjectMatterDetails?.declarationOtherDetails || "Or (As per Declaration)",

    "inland-transit-clauses":
      apiData.coverageAndClauses?.inlandTransitClauses || "",

    "international-clauses":
      apiData.coverageAndClauses?.internationalClauses || "",

    "warranties-add-ons":
      apiData.coverageAndClauses?.warrantiesAddOns || "",

    "marine-excess-clause":
      apiData.coverageAndClauses?.marineExcessClause || "",

    "latitude":
      apiData.locationOfProperty?.latitude || "",

    "longitude":
      apiData.locationOfProperty?.longitude || "",

    "property-address":
      apiData.locationOfProperty?.propertyAddress || "",

    "north-description":
      apiData.locationOfProperty?.northDescription || "",

    "west-description":
      apiData.locationOfProperty?.westDescription || "",

    "east-description":
      apiData.locationOfProperty?.eastDescription || "",

    "south-description":
      apiData.locationOfProperty?.southDescription || "",

    // Checkbox states (mapping from API response keys)
    "A": apiData.insurancePolicyParticularsCheckboxes?.A || "tick",
    "B": apiData.insurancePolicyParticularsCheckboxes?.B || "tick",
    "C": apiData.insurancePolicyParticularsCheckboxes?.C || "tick",
    "D": apiData.insurancePolicyParticularsCheckboxes?.D || "tick",
    "E": apiData.insurancePolicyParticularsCheckboxes?.E || "tick",
    "2.1A": apiData.subjectMatterCheckboxes?.["2.1A"] || "tick",
    "2.1B": apiData.subjectMatterCheckboxes?.["2.1B"] || "tick",
    "2.1C": apiData.subjectMatterCheckboxes?.["2.1C"] || "tick",
    "2.1D": apiData.subjectMatterCheckboxes?.["2.1D"] || "tick",
    "2.1E": apiData.subjectMatterCheckboxes?.["2.1E"] || "tick",
    "2.2A": apiData.coverageCheckboxes?.["2.2A"] || "tick",
    "2.2B": apiData.coverageCheckboxes?.["2.2B"] || "tick",
    "2.2C": apiData.coverageCheckboxes?.["2.2C"] || "tick",
    "2.2D": apiData.coverageCheckboxes?.["2.2D"] || "tick",
    "mapImageBase64": apiData.locationOfProperty?.mapImageBase64 || "",
    "policy-checked-statement":
      apiData.policyCheckedStatement ||
      "Insurance policy document thoroughly checked by the undersigned.",

    "security-arrangement-statement":
      apiData.securityArrangementStatement ||
      "Security Arrangement: Satisfactory (Round the Clock Presence)\nCompound wall/Gate height: Satisfactory, Fencing/CCTV Camera (Ok)",
  };
}
//kishore end
/**
 * TODO: Add About Loss transformation and payload building functions
 */

// ==================== COMMUNICATION TAB ====================

/**
 * TODO: Add Communication transformation and payload building functions
 * - transformCommunicationApiResponseToFieldData()
 * - buildCommunicationSaveRequest()
 */

export function transformEngineeringAboutPolicyApiResponseToFieldData(
  apiData: any
) {
  console.log(
    "[preliminaryStageHelpers] Transforming Engineering About Policy API response...",
  );

  const transformedData: Record<string, any> = {
    "policy-number": apiData.headerSection?.policyNumber || "",
    "active-status": apiData.headerSection?.activeStatus || "",
    "close-proximity": apiData.headerSection?.closeProximity || "",
    "vb-64": apiData.headerSection?.vb64 || "",

    "marine-policy-type":
      apiData.insurancePolicyParticulars?.marinePolicyType || "",
    "policy-period-from":
      apiData.insurancePolicyParticulars?.policyPeriodFrom || "",
    "total-sum-insured":
      apiData.insurancePolicyParticulars?.totalSumInsured || "",
    "relevant-si":
      apiData.insurancePolicyParticulars?.relevantSi || "",
    "limit-per-transit":
      apiData.insurancePolicyParticulars?.limitPerTransit || "",
    "limit-per-location":
      apiData.insurancePolicyParticulars?.limitPerLocation || "",
      "security-arrangement-statement":
  apiData.securityArrangementStatement || "",//abhi

    "declaration-doc-details":
      apiData.subjectMatterDetails?.declarationDocDetails || "",
    "nature-of-goods":
      apiData.subjectMatterDetails?.natureOfGoods || "",
    "value-of-goods":
      apiData.subjectMatterDetails?.valueOfGoods || "",
    "declaration-value-of-goods":
      apiData.subjectMatterDetails?.declarationValueOfGoods || "",
    "identification-mark":
      apiData.subjectMatterDetails?.identificationMark || "",
    "declaration-identification-mark":
      apiData.subjectMatterDetails?.declarationIdentificationMark || "",
    "marine-other-details":
      apiData.subjectMatterDetails?.marineOtherDetails || "",
    "declaration-other-details":
      apiData.subjectMatterDetails?.declarationOtherDetails || "",

    "inland-transit-clauses":
      apiData.coverageAndClauses?.inlandTransitClauses || "",
    "international-clauses":
      apiData.coverageAndClauses?.internationalClauses || "",
    "warranties-add-ons":
      apiData.coverageAndClauses?.warrantiesAddOns || "",
    "marine-excess-clause":
      apiData.coverageAndClauses?.marineExcessClause || "",

    latitude: apiData.locationOfProperty?.latitude || "",
    longitude: apiData.locationOfProperty?.longitude || "",
    "property-address":
      apiData.locationOfProperty?.propertyAddress || "",
    "north-description":
      apiData.locationOfProperty?.northDescription || "",
    "west-description":
      apiData.locationOfProperty?.westDescription || "",
    "east-description":
      apiData.locationOfProperty?.eastDescription || "",
    "south-description":
      apiData.locationOfProperty?.southDescription || "",
  };

  console.log(
    "[preliminaryStageHelpers] Engineering transformed field data:",
    transformedData,
  );

  return transformedData;
}

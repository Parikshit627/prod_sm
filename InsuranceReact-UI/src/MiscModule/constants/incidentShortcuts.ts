/**
 * Incident Detail Form Field Shortcuts
 * Centralized mapping of form field names to their display shortcuts
 * 
 * This allows easy maintenance and consistency across the application.
 * Update shortcuts here to reflect changes throughout the form.
 */

/**
 * Intimation Data Field Shortcuts (Read-only fields 1-15)
 */
export const intimationShortcuts = {
  department: '{department}',
  nonMotorType: '{nonMotorType}',
  surveyType: '{surveyType}',
  dateOfIntimation: '{dateOfIntimation}',
  dateOfLoss: '{dateOfLoss}',
  placeOfLoss: '{placeOfLoss}',
  assetDetail: '{assetDetail}',
  insurerName: '{insurerName}',
  insuredName: '{insuredName}',
  mobileNo: '{mobileNo}',
  estimatedLossAmount: '{estimatedLossAmount}',
  provisionalAmount: '{provisionalAmount}',
  reinstatementWith: '{reinstatementWith}',
  reinstatementMobile: '{reinstatementMobile}',
  reinstatementEmail: '{reinstatementEmail}',
} as const;

/**
 * Form Data Field Shortcuts (Editable fields 16-54)
 */
export const formDataShortcuts = {
  // Additional Details (16-30)
  financeBank: '{financeBank}',
  policyType: '{policyType}',
  subjectMatter: '{subjectMatterAsset}',
  endorsement: '{endorsement}',
  totalSumInsured: '{totalSumInsured}',
  relevantSumInsured: '{relevantSumInsured}',
  lossRevealedDate: '{lossRevealedDate}',
  personAtLoss: '{personAtLoss}',
  witnessAtLoss: '{witnessAtLoss}',
  surveyLocation: '{surveyLocation}',
  representativeAtSurvey: '{representativeAtSurvey}',
  firStatus: '{firStatus}',
  otherAuthority: '{otherAuthority}',
  purposeOfLivestock: '{purposeOfLivestock}',
  numberOfLivestock: '{numberOfLivestock}',

  // Livestock/Cattle Detail (31-56)
  healthCertificateDate: '{healthCertificateDate}',
  healthCertificateNo: '{healthCertificateNo}',
  valueInHealthCertificate: '{valueInHealthCert}',
  treatmentByDoctor: '{treatmentByDoctor}',
  doctorName: '{doctorName}',
  diseaseStartOn: '{diseaseStartDate}',
  treatmentDetails: '{treatmentDetails}',
  postMortemHeldBy: '{postMortemHeldBy}',
  postMortemDoctorName: '{postMortemDoctorName}',
  dateTimeDeath: '{dateTimeDeath}',
  postMortemHeld: '{postMortemHeld}',
  identificationTagNo: '{identificationTagNo}',
  identificationTagIntact: '{tagIntact}',
  breed: '{breed}',
  age: '{age}',
  colour: '{colour}',
  horns: '{horns}',
  marks: '{marks}',
  condition: '{condition}',
  milkAtStart: '{milkAtStart}',
  milk2MonthBefore: '{milk2MonthBefore}',
  milkAtDeath: '{milkAtDeath}',
  valuationByDoctor: '{valuationByDoctor}',
  marketValueAtLoss: '{marketValueAtLoss}',
  disposalMethod: '{disposalMethod}',
  causeOfLossByDoctor: '{causeOfLossByDoctor}',
} as const;

/**
 * Combined shortcuts for all fields
 * Provides a single source of truth for all shortcuts
 */
export const allShortcuts = {
  ...intimationShortcuts,
  ...formDataShortcuts,
} as const;

/**
 * Type definitions for type-safe access
 */
export type IntimationField = keyof typeof intimationShortcuts;
export type FormDataField = keyof typeof formDataShortcuts;
export type AllFields = keyof typeof allShortcuts;
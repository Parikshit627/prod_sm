/**
 * Redux Selectors for Incident Detail State
 * Centralized selectors for accessing incident detail data from Redux store
 */

import { RootState } from '../store';

console.log('[incidentDetailSelectors] Incident detail selectors initialized');

/**
 * Select entire incident detail state
 */
export const selectIncidentDetail = (state: RootState) => {
  console.log('[incidentDetailSelectors] selectIncidentDetail called');
  return state.incidentDetail;
};

/**
 * Select intimation data only
 */
export const selectIntimationData = (state: RootState) => {
  console.log('[incidentDetailSelectors] selectIntimationData called');
  return state.incidentDetail.intimationData;
};

/**
 * Select form data only
 */
export const selectFormData = (state: RootState) => {
  console.log('[incidentDetailSelectors] selectFormData called');
  return state.incidentDetail.formData;
};

/**
 * Select progress tracking
 */
export const selectProgress = (state: RootState) => {
  console.log('[incidentDetailSelectors] selectProgress called');
  return state.incidentDetail.progress;
};

/**
 * Select completion status
 */
export const selectIsComplete = (state: RootState) => {
  console.log('[incidentDetailSelectors] selectIsComplete called');
  return state.incidentDetail.isComplete;
};

/**
 * Select last saved timestamp
 */
export const selectLastSaved = (state: RootState) => {
  console.log('[incidentDetailSelectors] selectLastSaved called');
  return state.incidentDetail.lastSaved;
};

/**
 * Select dirty flag (unsaved changes)
 */
export const selectIsDirty = (state: RootState) => {
  console.log('[incidentDetailSelectors] selectIsDirty called');
  return state.incidentDetail.isDirty;
};

/**
 * Select overall progress percentage
 */
export const selectOverallProgress = (state: RootState) => {
  console.log('[incidentDetailSelectors] selectOverallProgress called');
  return state.incidentDetail.progress.overall;
};

/**
 * Select additional details progress percentage
 */
export const selectAdditionalProgress = (state: RootState) => {
  console.log('[incidentDetailSelectors] selectAdditionalProgress called');
  return state.incidentDetail.progress.additional;
};

/**
 * Select livestock details progress percentage
 */
export const selectLivestockProgress = (state: RootState) => {
  console.log('[incidentDetailSelectors] selectLivestockProgress called');
  return state.incidentDetail.progress.livestock;
};

/**
 * Select specific form field value
 */
export const selectFormField = (field: string) => (state: RootState) => {
  console.log('[incidentDetailSelectors] selectFormField called for:', field);
  return state.incidentDetail.formData[field as keyof typeof state.incidentDetail.formData];
};

/**
 * Select complete API-ready payload
 */
export const selectApiPayload = (state: RootState) => {
  console.log('[incidentDetailSelectors] selectApiPayload called - creating API-ready payload');
  
  const { intimationData, formData, progress, isComplete } = state.incidentDetail;
  
  return {
    intimationFields: intimationData,
    additionalDetails: {
      financeBank: formData.financeBank,
      policyType: formData.policyType,
      subjectMatter: formData.subjectMatter,
      endorsement: formData.endorsement,
      totalSumInsured: formData.totalSumInsured,
      relevantSumInsured: formData.relevantSumInsured,
      lossRevealedDate: formData.lossRevealedDate,
      personAtLoss: formData.personAtLoss,
      witnessAtLoss: formData.witnessAtLoss,
      surveyLocation: formData.surveyLocation,
      representativeAtSurvey: formData.representativeAtSurvey,
      firStatus: formData.firStatus,
      otherAuthority: formData.otherAuthority,
      purposeOfLivestock: formData.purposeOfLivestock,
      numberOfLivestock: formData.numberOfLivestock,
    },
    livestockCattleDetail: {
      healthCertificateDate: formData.healthCertificateDate,
      healthCertificateNo: formData.healthCertificateNo,
      valueInHealthCertificate: formData.valueInHealthCertificate,
      treatmentByDoctor: formData.treatmentByDoctor,
      diseaseStartOn: formData.diseaseStartOn,
      treatmentDetails: formData.treatmentDetails,
      postMortemHeldBy: formData.postMortemHeldBy,
      dateTimeDeath: formData.dateTimeDeath,
      postMortemHeld: formData.postMortemHeld,
      identificationTagNo: formData.identificationTagNo,
      identificationTagIntact: formData.identificationTagIntact,
      breed: formData.breed,
      age: formData.age,
      colour: formData.colour,
      horns: formData.horns,
      marks: formData.marks,
      condition: formData.condition,
      milkAtStart: formData.milkAtStart,
      milk2MonthBefore: formData.milk2MonthBefore,
      milkAtDeath: formData.milkAtDeath,
      valuationByDoctor: formData.valuationByDoctor,
      marketValueAtLoss: formData.marketValueAtLoss,
      disposalMethod: formData.disposalMethod,
      causeOfLossByDoctor: formData.causeOfLossByDoctor,
    },
    metadata: {
      isComplete,
      overallProgress: progress.overall,
      additionalProgress: progress.additional,
      livestockProgress: progress.livestock,
      lastSaved: state.incidentDetail.lastSaved,
    },
  };
};

console.log('[incidentDetailSelectors] All selectors defined successfully');

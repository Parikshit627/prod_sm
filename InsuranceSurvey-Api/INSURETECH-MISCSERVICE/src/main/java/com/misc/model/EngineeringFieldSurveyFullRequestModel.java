package com.misc.model;


import lombok.Data;

@Data
public class EngineeringFieldSurveyFullRequestModel {

    private MarineMetaDataModel metaData;

    // 1. Policy, Sum Insured & Compliance
    private String sumInsuredPolicy;
    private String affectedItemSumInsured;
    private String listEndorsementFar;
    private String assetNumberSchedule;
    private String namePlateDetail;
    private String reinstatementValue;
    private String currentValueItem;
    private String otherInsuranceDetail;
    private String purchaseInvoiceAvailable;
    private String billedBy;
    private String billedTo;
    private String billNumberDateValueTaxTotal;
    private String installationDetail;
    private String maintenanceAgreementAmc;
    private String mfgGuaranteeWarranty;
    private String operatorCompetenceConfirmed;
    private String priorRepairHistory;

    // 2. Incident & Loss Narrative
    private String dateOfLoss;
    private String exactPlaceOfLoss;
    private String spotSurveyPhotosTaken;
    private String perilOfIncidentNarrated;
    private String nameOfPersonOperating;
    private String contactDetailsOperator;
    private String relationshipWithInsured;
    private String briefParticularsAccidentLoss;
    private String nameOfWitness;
    private String contactDetailsWitness;
    private String informedToAnyAuthority;
    private String reasonForNotReporting;
    private String typeOfAuthority;
    private String nameOfAuthority;
    private String reportNumberIssued;
    private String dateOfReport;

    // 3. Repair Execution & Cost
    private String repairInvoiceNoDateAmountTaxTotal;
    private String estimatedLossAmountRs;
    private String serviceEngineerReportAvailable;
    private String costOfReplacementSameSpec;
    private String identityNameRepairerWorkshop;
    private String repairCarriedOutInHouse;
    private String stockInvoiceIfInHouse;
    private String nameOfExternalRepairer;
    private String addressContactRepairer;
    private String temporaryRepairStabilization;
    private String salvageItemsIdentified;
    private String debrisClearanceDetails;

    // 4. Affected Equipment Profile
    private String descriptionOfMachineEquipment;
    private String manufacturerDetails;
    private String yearOfManufacturing;
    private String machineSerialNo;
    private String dateOfLastMaintenance;

    // 5. Historical Repairs & Losses
    private String priorRepairDate;
    private String priorRepairNature;
    private String priorRepairPartAffected;
    private String priorRepairCost;
    private String previousLossDate;
    private String previousLossDescription;
    private String previousLossValue;
    private String previousLossInsurerName;

    // 6. Ownership, Interests & Disclosures
    private String willingToDiscloseOtherInterest;
    private String insuredSoleOwner;
    private String nameOfEntityOtherInterest;
    private String natureOfInterestHeld;
    private String addressMobileInterestedParty;
    private String willingToProvideOtherInfo;
    private String specificsOfOtherInformation;

    // 7. Technical Data & Measurements
    private String commissioningDateDrawings;
    private String oemTechnicalReportOnCause;
    private String sparePartsAvailability;
    private String calibrationTestCertificates;
    private String vibrationAlignmentReadings;
    private String pressureTemperatureReadings;
    private String electricalMeasurements;
    private String fluidOilAnalysisResults;
    private String nonDestructiveTestResults;

    // 8. Liability & Evidence Chain
    private String thirdPartyDetailsContact;
    private String thirdPartyWitnessStatement;
    private String policeRegulatoryRef;
    private String subrogationIntentRecoveryAmount;
    private String indexedChecklistOfDocuments;
    private String chainOfCustodyLogForSamples;

    // 9. Cost Analysis, Fraud & Lab Tests
    private String repairCostBreakdown;
    private String replacementCostNewSameSpec;
    private String depreciationApplied;
    private String salvageValueDeduction;
    private String additionalCosts;
    private String downtimeConsequentialLoss;
    private String repairVsReplaceRecommendation;
    private String inconsistenciesStatementsVsEvidence;
    private String lateNotificationDelay;
    private String overValuationOfQuotes;
    private String concealedPriorDamageRepair;
    private String relatedPartyInvolvement;
    private String missingMaintenanceRecords;
    private String metallurgicalFractography;
    private String chemicalOilDga;
    private String electricalDiagnosticsHipot;
    private String vibrationSpectrum;
    private String accelerantResidueTest;
}
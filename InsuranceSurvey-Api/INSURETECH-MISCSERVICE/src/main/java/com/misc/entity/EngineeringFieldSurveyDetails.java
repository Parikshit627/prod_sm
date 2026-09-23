package com.misc.entity;


import java.sql.Timestamp;
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "engineering_field_survey_details", schema = "cattledb")
public class EngineeringFieldSurveyDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long engineeringFieldSurveyGenId;

    private Long cattleIntimationGenId;
    private String referenceNo;
    private String companyGenId;
    private Integer currentStatus;

    // ==========================================
    // 1. Policy, Sum Insured & Compliance 
    // ==========================================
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
    @Column(length = 1000)
    private String billNumberDateValueTaxTotal;
    @Column(length = 1000)
    private String installationDetail;
    private String maintenanceAgreementAmc;
    private String mfgGuaranteeWarranty;
    private String operatorCompetenceConfirmed;
    @Column(length = 1000)
    private String priorRepairHistory;

    // ==========================================
    // 2. Incident & Loss Narrative 
    // ==========================================
    private String dateOfLoss;
    private String exactPlaceOfLoss;
    private String spotSurveyPhotosTaken;
    private String perilOfIncidentNarrated;
    private String nameOfPersonOperating;
    private String contactDetailsOperator;
    private String relationshipWithInsured;
    @Column(length = 1500)
    private String briefParticularsAccidentLoss;
    private String nameOfWitness;
    private String contactDetailsWitness;
    private String informedToAnyAuthority;
    @Column(length = 1000)
    private String reasonForNotReporting;
    private String typeOfAuthority;
    private String nameOfAuthority;
    private String reportNumberIssued;
    private String dateOfReport;

    // ==========================================
    // 3. Repair Execution & Cost
    // ==========================================
    @Column(length = 1000)
    private String repairInvoiceNoDateAmountTaxTotal;
    private String estimatedLossAmountRs;
    private String serviceEngineerReportAvailable;
    private String costOfReplacementSameSpec;
    private String identityNameRepairerWorkshop;
    private String repairCarriedOutInHouse;
    private String stockInvoiceIfInHouse;
    private String nameOfExternalRepairer;
    private String addressContactRepairer;
    @Column(length = 1000)
    private String temporaryRepairStabilization;
    @Column(length = 1000)
    private String salvageItemsIdentified;
    @Column(length = 1000)
    private String debrisClearanceDetails;

    // ==========================================
    // 4. Affected Equipment Profile 
    // ==========================================
    @Column(length = 1000)
    private String descriptionOfMachineEquipment;
    private String manufacturerDetails;
    private String yearOfManufacturing;
    private String machineSerialNo;
    private String dateOfLastMaintenance;

    // ==========================================
    // 5. Historical Repairs & Losses
    // ==========================================
    private String priorRepairDate;
    @Column(length = 1000)
    private String priorRepairNature;
    private String priorRepairPartAffected;
    private String priorRepairCost;
    private String previousLossDate;
    @Column(length = 1000)
    private String previousLossDescription;
    private String previousLossValue;
    private String previousLossInsurerName;

    // ==========================================
    // 6. Ownership, Interests & Disclosures 
    // ==========================================
    private String willingToDiscloseOtherInterest;
    private String insuredSoleOwner;
    private String nameOfEntityOtherInterest;
    private String natureOfInterestHeld;
    private String addressMobileInterestedParty;
    private String willingToProvideOtherInfo;
    @Column(length = 1000)
    private String specificsOfOtherInformation;

    // ==========================================
    // 7. Technical Data & Measurements
    // ==========================================
    @Column(length = 1000)
    private String commissioningDateDrawings;
    @Column(length = 1500)
    private String oemTechnicalReportOnCause;
    private String sparePartsAvailability;
    private String calibrationTestCertificates;
    @Column(length = 1000)
    private String vibrationAlignmentReadings;
    @Column(length = 1000)
    private String pressureTemperatureReadings;
    @Column(length = 1000)
    private String electricalMeasurements;
    @Column(length = 1000)
    private String fluidOilAnalysisResults;
    @Column(length = 1000)
    private String nonDestructiveTestResults;

    // ==========================================
    // 8. Liability & Evidence Chain 
    // ==========================================
    private String thirdPartyDetailsContact;
    @Column(length = 1500)
    private String thirdPartyWitnessStatement;
    private String policeRegulatoryRef;
    private String subrogationIntentRecoveryAmount;
    @Column(length = 1500)
    private String indexedChecklistOfDocuments;
    @Column(length = 1000)
    private String chainOfCustodyLogForSamples;

    // ==========================================
    // 9. Cost Analysis, Fraud & Lab Tests 
    // ==========================================
    @Column(length = 1500)
    private String repairCostBreakdown;
    private String replacementCostNewSameSpec;
    private String depreciationApplied;
    private String salvageValueDeduction;
    private String additionalCosts;
    @Column(length = 1000)
    private String downtimeConsequentialLoss;
    @Column(length = 1000)
    private String repairVsReplaceRecommendation;
    @Column(length = 1500)
    private String inconsistenciesStatementsVsEvidence;
    private String lateNotificationDelay;
    private String overValuationOfQuotes;
    private String concealedPriorDamageRepair;
    private String relatedPartyInvolvement;
    private String missingMaintenanceRecords;
    @Column(length = 1000)
    private String metallurgicalFractography;
    @Column(length = 1000)
    private String chemicalOilDga;
    @Column(length = 1000)
    private String electricalDiagnosticsHipot;
    @Column(length = 1000)
    private String vibrationSpectrum;
    @Column(length = 1000)
    private String accelerantResidueTest;

    // ==========================================
    // Audit Metadata
    // ==========================================
    private String createdBy;
    private Timestamp createdDtm;
    private String updatedBy;
    private Timestamp updatedDtm;
    private String source;
    private String formVersion;
    
    
    private String ramarkAndFindingOne;
    private String ramarkAndFindingTwo;
    private String ramarkAndFindingThree;
    private String ramarkAndFindingFour;
    private String ramarkAndFindingFive;
    private String ramarkAndFindingSix;
    private String ramarkAndFindingSeven;
    private String ramarkAndFindingEight;
    private String ramarkAndFindingNine;
}
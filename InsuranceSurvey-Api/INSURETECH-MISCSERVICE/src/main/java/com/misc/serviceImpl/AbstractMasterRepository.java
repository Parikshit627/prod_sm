package com.misc.serviceImpl;

import org.springframework.beans.factory.annotation.Autowired;

import com.misc.repo.AboutClaimRepo;
import com.misc.repo.AboutLossLorRepo;
import com.misc.repo.AboutLossRepo;
import com.misc.repo.AnnexureCoverPageRepo;
import com.misc.repo.CattleAboutLossRepository;
import com.misc.repo.CattleAdditionalDetailsRepo;
import com.misc.repo.CattleAnnexureChecklistRepo;
import com.misc.repo.CattleAssessmentRepo;
import com.misc.repo.CattleCommentsRepo;
import com.misc.repo.CattleConclusionRepo;
import com.misc.repo.CattleCoordinatesRepo;
import com.misc.repo.CattleIntimationDetailsRepo;
import com.misc.repo.CattleLivestockDetailRepo;
import com.misc.repo.CattleParametersRepo;
import com.misc.repo.CattleScheduleRepo;
import com.misc.repo.CommunicationMasterRepo;
import com.misc.repo.CompanyInspectionCardMasterRepository;
import com.misc.repo.CompanyInspectionCardRepository;
import com.misc.repo.ConclusionMasterRepo;
import com.misc.repo.EfficiencyRepo;
import com.misc.repo.EngineeringAssessmentDetailsRepository;
import com.misc.repo.EngineeringAssessmentSheetRepository;
import com.misc.repo.EngineeringEsrDetailsRepo;
import com.misc.repo.EngineeringEsrItemRepo;
import com.misc.repo.EngineeringFieldSurveyDetailsRepo;

import com.misc.repo.FinalDocumentSubmissionRepo;
import com.misc.repo.InspectionCommentsRepo;
import com.misc.repo.InspectionEvaluationRepo;
import com.misc.repo.InspectionCardMasterRepository;
import com.misc.repo.InspectionReferenceNoCounterRepo;
import com.misc.repo.InspectionRepo;
import com.misc.repo.MarineAboutPolicyRepo;
import com.misc.repo.MarineAssessmentDetailsRepository;
import com.misc.repo.MarineAssessmentSheetRepo;
import com.misc.repo.MarineCommunicationRepository;
import com.misc.repo.MarineControlCardRepository;
import com.misc.repo.MarineDashboardRepo;
import com.misc.repo.MarineEWayBillItemRepo;
import com.misc.repo.MarineGrLrItemRepo;
import com.misc.repo.MarineIncidentDetailsRepo;
import com.misc.repo.MarineInvoiceItemRepo;
import com.misc.repo.MarineJirDetailsRepo;
import com.misc.repo.MarineJirInvoiceItemRepo;
import com.misc.repo.PlanFeatureMappingRepo;
import com.misc.repo.PricingMasterRepository;
import com.misc.repo.ReferenceCattleIntimationDetailsRepo;
import com.misc.repo.ReferenceNoCounterRepo;
import com.misc.repo.RegisteredRepo;
import com.misc.repo.StatusRepo;
import com.misc.repo.UserFeatureOverrideRepo;
import com.misc.repo.UserPricingMasterRepo;

abstract class AbstractMasterRepository {

//	@Autowired
//	UserSurveyorBasicDetailsRepo userSurveyorBasicDetailsRepo;

	@Autowired
	StatusRepo statusRepo;

	@Autowired
	EfficiencyRepo efficiencyRepo;

//	@Autowired
//	LinkGeneratedHistoryRepo linkGeneratedHistoryRepo;
//
//	@Autowired
//	InsurerDetailsRepo insurerDetailsRepo;
//
//	@Autowired
//	UnderWritingOfficeRepo underWritingOfficeRepo;
//
//	@Autowired
//	ClaimProcessingOfficeRepo claimProcessingOfficeRepo;
//
//	@Autowired
//	WorkShopDetailsRepo workShopDetailsRepo;
//
//	@Autowired
//	PolicyDetailsRepo policyDetailsRepo;
//
//	@Autowired
//	VehicleDetailsRepo vehicleDetailsRepo;
//
//	@Autowired
//	DriverParticularsDetailsRepo driverParticularsDetailsRepo;
//
//	@Autowired
//	LossDetailsRepo lossDetailsRepo;
//
//	@Autowired
//	AssemblyDetailsRepo assemblyDetailsRepo;
//
//	@Autowired
//	LabourDetailsRepo labourDetailsRepo;
//
//	@Autowired
//	DamageDetailsRepo damageDetailsRepo;
//
//	@Autowired
//	ExteriorCarPartsRepo partsMasterDetailsRepo;
//
//	@Autowired
//	ConclusionRepo conclusionRepo;
//
//	@Autowired
//	EnclosuresRepo enclosuresRepo;
//
//	@Autowired
//	ObservationsRepo observationsRepo;
//
//	@Autowired
//	NotesRepo notesRepo;
//
//	@Autowired
//	VehicleTypeDetailsRepo vehicleTypeDetailsRepo;
//
//	@Autowired
//	MetalTypeRepo metalTypeRepo;
//
	@Autowired
	FinalDocumentSubmissionRepo finalDocumentSubmissionRepo;
//
//	@Autowired
//	FinalConclusionRepo finalConclusionRepo;
//
//	@Autowired
//	ReportDocumentUploadRepo reportDocumentUploadRepo;
//
//	@Autowired
//	JasperDataRepo jasperDataRepo;
//
//	@Autowired
//	EmailTemplateRepo emailTemplateRepo;
//	
//	@Autowired
//	CompanyRegisteredRepo companyRegisteredRepo;
//
//	@Autowired
//	BranchMasterRepo branchMasterRepo;
//
//	@Autowired
//	MetalCalculationRepository metalCalculationRepository;
//
//	@Autowired
//	InvoiceRepository invoiceRepository;
//
	@Autowired
	ReferenceNoCounterRepo referenceNoCounterRepo;
//
//	@Autowired
//	TicketRepo ticketRepo;
//
//	@Autowired
//	InvoiceNoCounterRepo invoiceNoCounterRepo;
//
	@Autowired
	RegisteredRepo registeredRepo;
//
//	@Autowired
//	ItemRepo itemRepo;
//
//	@Autowired
//	VehicleMasterDetailsRepo vehicleMasterDetailsRepo;
//
//	@Autowired
//	VehicleCompanyDetailsRepo vehicleCompanyDetailsRepo;
//
//	@Autowired
//	EmailHistoryRepo emailHistoryRepo;
//
//	@Autowired
//	FuelTypeRepo fuelTypeRepo;
//
//	@Autowired
//	VehicleModelRepo vehicleModelRepo;
//
//	@Autowired
//	VehicleVariantRepo vehicleVariantRepo;
//
//	@Autowired
//	PartAssessmentProRepo partAssessmentProRepo;
//
//	@Autowired
//	LabourAssessmentProRepo labourAssessmentProRepo;
//
//	@Autowired
//	CalculationPartAssessmentProRepo calculationPartAssessmentProRepo;
//
////	Change -- Aman -- Start --- 01-09-2025
//	@Autowired
//	PhotoPendingAiRepo photoPendingAiRepo;
////	Change -- Aman -- End --- 01-09-2025
//
//	@Autowired
//	CalculationLabourAssessmentProRepo calculationLabourAssessmentProRepo;
//
//	@Autowired
//	ConclusionAssessmentProRepo conclusionAssessmentProRepo;
//
//	@Autowired
//	MasterDocumentRequiredRepo masterDocumentRequiredRepo;
//
//	@Autowired
//	ImageAnnotationRepository imageAnnotationRepository;
//
//	@Autowired
//	AIComponentDetailsRepo aiComponentDetailsRepo;
//
//	@Autowired
//	AiDamagesRepo aiDamagesRepo;
//
//	@Autowired
//	AiImagesRepo aiImagesRepo;

	@Autowired
	CattleIntimationDetailsRepo cattleIntimationDetailsRepo;

	@Autowired
	CattleCommentsRepo cattleCommentsRepo;

	@Autowired
	CattleAdditionalDetailsRepo cattleAdditionalDetailsRepo;

	@Autowired
	CattleLivestockDetailRepo cattleLivestockDetailRepo;

	@Autowired
	CattleConclusionRepo cattleConclusionRepo;

	@Autowired
	CattleIntimationDetailsRepo cattleIntimationRepo;

	@Autowired
	AnnexureCoverPageRepo annexureCoverPageRepo;

	@Autowired
	AboutLossRepo aboutLossRepo;

	@Autowired
	AboutLossLorRepo aboutLossLorRepo;

	@Autowired
	CattleCoordinatesRepo cattleCoordinatesRepo;
	@Autowired
	CattleAssessmentRepo cattleAssessmentRepo;

	@Autowired
	AboutClaimRepo aboutClaimRepo;

	@Autowired
	CattleScheduleRepo cattleScheduleRepo;

	@Autowired
	CattleParametersRepo cattleParametersRepo;

	@Autowired
	CattleAnnexureChecklistRepo cattleAnnexureChecklistRepo;
//
//	@Autowired
//	ContactUsRepo contactUsRepo;
//
//	@Autowired
//	UserViewStatusRepo userViewStatusRepo;
//
//	@Autowired
//	SurveyLinksRepository surveyLinksRepo;
//
//	@Autowired
//	OrientalClaimDetailsRepo orientalClaimDetailsRepo;
//
//	@Autowired
//	OrientalPolicyDetailsRepo orientalPolicyDetailsRepo;
//
//	@Autowired
//	OrientalCoverDetailsRepo orientalCoverDetailsRepo;
//
//	@Autowired
//	LicenceTypeMasterRepository licenceTypeMasterRepo;
//
//	@Autowired
//	InsuranceCompanyLoginRepo insuranceCompanyLoginRepo;
//
//	@Autowired
//	PolicyTypeMasterRepository PolicyTypeMasterRepo;
//
//	@Autowired
//	StateMasterRepository StateMasterRepo;

	@Autowired
	CattleAboutLossRepository cattleAboutLossRepo;

	@Autowired
	PricingMasterRepository pricingMasterRepo;

//	@Autowired
//	RtoMasterRepository rtoMasterRepo;
//
//	@Autowired
//	AnalyticDashboardDataRepository analyticDashboardDataRepo;

	@Autowired
	MarineCommunicationRepository marineCommunicationRepo;

	@Autowired
	CommunicationMasterRepo communicationMasterRepo;
//
	@Autowired
	UserPricingMasterRepo userPricingMasterRepo;

	@Autowired
	PlanFeatureMappingRepo planFeatureMappingRepo;

	@Autowired
	UserFeatureOverrideRepo userFeatureOverrideRepo;
//	
	@Autowired
	MarineAssessmentDetailsRepository marineAssessmentDetailsRepo;
    
    @Autowired
    MarineJirDetailsRepo marineJirDetailsRepo; 
    
    @Autowired
    MarineJirInvoiceItemRepo marineJirInvoiceItemRepo; 

	@Autowired
	MarineIncidentDetailsRepo marineIncidentRepo;

	@Autowired
	MarineInvoiceItemRepo invoiceRepo;

	@Autowired
	MarineEWayBillItemRepo ewayBillRepo;

	@Autowired
	MarineGrLrItemRepo grLrRepo;

	@Autowired
	MarineAboutPolicyRepo marineAboutPolicyRepo;
	
	@Autowired
	MarineAssessmentSheetRepo marineAssessmentSheetRepo;
	
	@Autowired
	ConclusionMasterRepo conclusionMasterRepo;

	@Autowired
	MarineDashboardRepo marineDashboardRepo;
	

    @Autowired
    MarineControlCardRepository marineControlCardRepo;

 
    @Autowired
    InspectionCardMasterRepository cardMasterRepo;

	@Autowired
	InspectionRepo inspectionRepo;
	
	@Autowired
	InspectionReferenceNoCounterRepo inspectionReferenceNoCounterRepo;
	@Autowired
	InspectionCommentsRepo inspectionCommentsRepo;
	
	@Autowired
	InspectionEvaluationRepo inspectionEvaluationRepo;
	
	@Autowired
	ReferenceCattleIntimationDetailsRepo referenceCattleIntimationDetailsRepo;
	
	@Autowired  
	EngineeringEsrDetailsRepo engineeringEsrDetailsRepo;
	
	@Autowired  
	EngineeringEsrItemRepo engineeringEsrItemRepo;
	
	@Autowired
    EngineeringAssessmentDetailsRepository engineeringAssessmentDetailsRepo;

    @Autowired
    EngineeringAssessmentSheetRepository engineeringAssessmentSheetRepo;
    
    @Autowired
    EngineeringFieldSurveyDetailsRepo engineeringFieldSurveyDetailsRepo;
    
    //kishore change 03-12-2026
    @Autowired
    CompanyInspectionCardMasterRepository companyInspectionCardMasterRepo;

    @Autowired
    CompanyInspectionCardRepository companyInspectionCardRepo;
    //kishore end
}
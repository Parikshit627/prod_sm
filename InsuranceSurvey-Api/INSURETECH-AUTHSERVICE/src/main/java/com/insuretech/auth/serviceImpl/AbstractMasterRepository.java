package com.insuretech.auth.serviceImpl;

import org.springframework.beans.factory.annotation.Autowired;

import com.insuretech.auth.repo.BrandingRepo;
import com.insuretech.auth.repo.CattleIntimationDetailsRepo;
import com.insuretech.auth.repo.CommonInfoRepo;
import com.insuretech.auth.repo.CompanyRegisteredRepo;
import com.insuretech.auth.repo.EfficiencyRepo;
import com.insuretech.auth.repo.GuestUserRepo;
import com.insuretech.auth.repo.KnowledgeContentPagesRepo;
import com.insuretech.auth.repo.KnowledgeContentRepo;
import com.insuretech.auth.repo.PlanFeatureMappingRepo;
import com.insuretech.auth.repo.ReferenceNoCounterRepo;
import com.insuretech.auth.repo.RegistationCounterRepo;
import com.insuretech.auth.repo.RegisteredRepo;
import com.insuretech.auth.repo.ServicesProvidedRepo;
import com.insuretech.auth.repo.UserBranchRepo;
import com.insuretech.auth.repo.UserFeatureOverrideRepo;
import com.insuretech.auth.repo.UserInsurenceCompanyDetailRepo;
import com.insuretech.auth.repo.UserSurveyorBasicDetailsRepo;

abstract class AbstractMasterRepository {

	@Autowired
	RegisteredRepo registeredRepo;

	@Autowired
	EfficiencyRepo efficiencyRepo;

	@Autowired
	CompanyRegisteredRepo companyRegisteredRepo;

	@Autowired
	ServicesProvidedRepo servicesProvidedRepo;

	@Autowired
	UserSurveyorBasicDetailsRepo userSurveyorBasicDetailsRepo;

	@Autowired
	UserBranchRepo userBranchRepo;

	@Autowired
	GuestUserRepo guestUserRepository;

	@Autowired
	RegistationCounterRepo registationCounterRepo;

	@Autowired
	ReferenceNoCounterRepo referenceNoCounterRepo;

	@Autowired
	CattleIntimationDetailsRepo cattleIntimationDetailsRepo;

	@Autowired
	CommonInfoRepo appDownloadsRepo;

	@Autowired
	KnowledgeContentRepo knowledgeContentRepo;
	
	@Autowired
	KnowledgeContentPagesRepo knowledgeContentPagesRepo;
	
	@Autowired
	PlanFeatureMappingRepo planFeatureMappingRepo;
	
	@Autowired
	UserFeatureOverrideRepo userFeatureOverrideRepo;

	
	//change --aayush -- start 14-08-2026
	@Autowired
	UserInsurenceCompanyDetailRepo userInsurenceCompanyDetailRepo;
			//change --aayush -- end 14-08-2026
	
	@Autowired
	BrandingRepo brandingRepo;
}

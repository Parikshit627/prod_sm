package com.file.serviceImpl;

import org.springframework.beans.factory.annotation.Autowired;

import com.file.helper.DmsServer;
import com.file.repo.AsyncFileDetailsRepo;
import com.file.repo.CattleIntimationDetailsRepo;
import com.file.repo.FinalDocumentSubmissionRepo;
import com.file.repo.UserSurveyorBasicDetailsRepo;

abstract class AbstractMasterRepository {

	@Autowired
	DmsServer dmsServer;
	
	@Autowired
	FinalDocumentSubmissionRepo repo;

	@Autowired
	AsyncFileDetailsRepo asyncFileDetailsRepo;
	
	@Autowired
	UserSurveyorBasicDetailsRepo userSurveyorBasicDetailsRepo;
	
	@Autowired
	CattleIntimationDetailsRepo cattleIntimationDetailsRepo;
}

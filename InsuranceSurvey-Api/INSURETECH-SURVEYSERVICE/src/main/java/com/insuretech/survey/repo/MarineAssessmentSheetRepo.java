package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.MarineAssessmentSheet;

@Repository
public interface MarineAssessmentSheetRepo extends JpaRepository<MarineAssessmentSheet, Long>{
	
	MarineAssessmentSheet findByCattleIntimationGenId(Long cattleIntimationGenId);

}

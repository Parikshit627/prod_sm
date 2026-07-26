package com.misc.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.entity.MarineAssessmentSheet;

@Repository
public interface MarineAssessmentSheetRepo extends JpaRepository<MarineAssessmentSheet, Long>{
	
	MarineAssessmentSheet findByCattleIntimationGenId(Long cattleIntimationGenId);

}

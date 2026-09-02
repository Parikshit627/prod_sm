package com.misc.repo;


import org.springframework.data.jpa.repository.JpaRepository;
import com.misc.entity.EngineeringAssessmentSheet;

public interface EngineeringAssessmentSheetRepository extends JpaRepository<EngineeringAssessmentSheet, Long> {

    EngineeringAssessmentSheet findByCattleIntimationGenId(Long cattleIntimationGenId);
}
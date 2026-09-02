package com.misc.repo;


import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.misc.entity.EngineeringAssessment;

public interface EngineeringAssessmentDetailsRepository extends JpaRepository<EngineeringAssessment, Long> {

    Optional<EngineeringAssessment> findByCattleIntimationGenId(Long cattleIntimationGenId);
}
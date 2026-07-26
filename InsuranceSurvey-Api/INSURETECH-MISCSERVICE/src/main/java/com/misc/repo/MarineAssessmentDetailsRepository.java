package com.misc.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.MarineAssessment;

public interface MarineAssessmentDetailsRepository extends JpaRepository<MarineAssessment, Long> {

	Optional<MarineAssessment> findByCattleIntimationGenId(Long cattleIntimationGenId);
}

package com.misc.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.entity.CattleAssessment;

@Repository
public interface CattleAssessmentRepo extends JpaRepository<CattleAssessment , Long> {
	Optional<CattleAssessment> findByCattleIntimationGenId(Long cattleIntimationGenId);
}

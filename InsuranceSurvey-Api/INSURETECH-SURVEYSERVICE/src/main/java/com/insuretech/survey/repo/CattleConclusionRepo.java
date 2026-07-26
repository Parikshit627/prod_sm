package com.insuretech.survey.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.AboutPolicy;
import com.insuretech.survey.entity.CattleConclusion;

@Repository
public interface CattleConclusionRepo extends JpaRepository<CattleConclusion, Long> {

	Optional<CattleConclusion> findByCattleIntimationGenId(Long cattleIntimationGenId);
}

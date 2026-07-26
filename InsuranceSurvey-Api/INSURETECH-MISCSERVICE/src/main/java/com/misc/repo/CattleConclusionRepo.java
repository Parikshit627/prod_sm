package com.misc.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.entity.CattleConclusion;

@Repository
public interface CattleConclusionRepo extends JpaRepository<CattleConclusion, Long> {

	Optional<CattleConclusion> findByCattleIntimationGenId(Long cattleIntimationGenId);
}

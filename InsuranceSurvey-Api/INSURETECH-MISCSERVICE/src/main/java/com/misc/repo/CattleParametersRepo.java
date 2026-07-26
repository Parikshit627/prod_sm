package com.misc.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.CattleParametersTab;

public interface CattleParametersRepo extends JpaRepository<CattleParametersTab  , Long> {
	Optional<CattleParametersTab> findByCattleIntimationGenId(Long cattleIntimationGenId);

}

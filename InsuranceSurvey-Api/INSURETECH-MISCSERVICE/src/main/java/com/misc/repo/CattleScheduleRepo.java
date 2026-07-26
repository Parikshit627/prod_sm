package com.misc.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.CattleScheduleTab;

public interface CattleScheduleRepo  extends JpaRepository<CattleScheduleTab  , Long> {
	Optional<CattleScheduleTab> findByCattleIntimationGenId(Long cattleIntimationGenId);
}

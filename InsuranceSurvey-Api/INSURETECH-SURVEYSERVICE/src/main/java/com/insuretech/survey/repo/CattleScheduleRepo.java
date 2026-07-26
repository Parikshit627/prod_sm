package com.insuretech.survey.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.insuretech.survey.entity.CattleScheduleTab ;

public interface CattleScheduleRepo  extends JpaRepository<CattleScheduleTab  , Long> {
	Optional<CattleScheduleTab> findByCattleIntimationGenId(Long cattleIntimationGenId);
}

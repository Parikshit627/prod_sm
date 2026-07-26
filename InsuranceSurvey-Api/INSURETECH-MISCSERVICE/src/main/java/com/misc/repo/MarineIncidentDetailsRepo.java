package com.misc.repo;


import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.MarineIncidentDetails;

public interface MarineIncidentDetailsRepo extends JpaRepository<MarineIncidentDetails, Long> {
	//kishore
    Optional<MarineIncidentDetails> findByCattleIntimationGenId(Long cattleIntimationGenId);
}
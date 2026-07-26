package com.insuretech.survey.repo;


import org.springframework.data.jpa.repository.JpaRepository;
import com.insuretech.survey.entity.MarineIncidentDetails;
import java.util.Optional;

public interface MarineIncidentDetailsRepo extends JpaRepository<MarineIncidentDetails, Long> {
	//kishore
    Optional<MarineIncidentDetails> findByCattleIntimationGenId(Long cattleIntimationGenId);
}
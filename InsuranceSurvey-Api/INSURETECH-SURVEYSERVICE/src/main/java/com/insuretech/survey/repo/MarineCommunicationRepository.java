package com.insuretech.survey.repo;

import com.insuretech.survey.entity.MarineCommunication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MarineCommunicationRepository
        extends JpaRepository<MarineCommunication, Long> {

    Optional<MarineCommunication>
        findByCattleIntimationGenId(Long id);
}
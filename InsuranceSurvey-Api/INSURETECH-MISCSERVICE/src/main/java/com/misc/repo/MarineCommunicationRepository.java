package com.misc.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.MarineCommunication;

public interface MarineCommunicationRepository
        extends JpaRepository<MarineCommunication, Long> {

    Optional<MarineCommunication>
        findByCattleIntimationGenId(Long id);
}
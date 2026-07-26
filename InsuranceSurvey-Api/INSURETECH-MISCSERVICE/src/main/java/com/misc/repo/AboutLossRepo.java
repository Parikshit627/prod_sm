package com.misc.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.AboutLoss;

public interface AboutLossRepo extends JpaRepository<AboutLoss, Long> {
    Optional<AboutLoss> findByCattleIntimationGenId(Long id);
}
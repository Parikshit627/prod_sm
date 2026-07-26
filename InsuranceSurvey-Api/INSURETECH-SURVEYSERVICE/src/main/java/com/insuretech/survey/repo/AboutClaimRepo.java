package com.insuretech.survey.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.AboutClaim;

@Repository
public interface AboutClaimRepo extends JpaRepository<AboutClaim, Long> {
    Optional<AboutClaim> findByCattleIntimationGenId(Long cattleIntimationGenId);
}
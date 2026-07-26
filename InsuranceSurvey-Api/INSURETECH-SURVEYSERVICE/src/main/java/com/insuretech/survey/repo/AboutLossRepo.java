package com.insuretech.survey.repo;

import com.insuretech.survey.entity.AboutLoss;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AboutLossRepo extends JpaRepository<AboutLoss, Long> {
    Optional<AboutLoss> findByCattleIntimationGenId(Long id);
}
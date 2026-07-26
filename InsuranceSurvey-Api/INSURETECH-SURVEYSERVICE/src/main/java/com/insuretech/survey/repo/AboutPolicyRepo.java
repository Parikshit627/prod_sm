package com.insuretech.survey.repo;

import com.insuretech.survey.entity.AboutPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface AboutPolicyRepo extends JpaRepository<AboutPolicy, Long> {
    Optional<AboutPolicy> findByCattleIntimationGenId(Long cattleIntimationGenId);
}
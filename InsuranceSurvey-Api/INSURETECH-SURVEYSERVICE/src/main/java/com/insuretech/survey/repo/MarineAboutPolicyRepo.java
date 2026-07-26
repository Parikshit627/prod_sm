package com.insuretech.survey.repo;


import com.insuretech.survey.entity.MarineAboutPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface MarineAboutPolicyRepo extends JpaRepository<MarineAboutPolicy, Long> {
    Optional<MarineAboutPolicy> findByCattleIntimationGenId(Long cattleIntimationGenId);
}
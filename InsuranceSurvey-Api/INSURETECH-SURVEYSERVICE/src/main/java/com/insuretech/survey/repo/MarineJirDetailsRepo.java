package com.insuretech.survey.repo;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.insuretech.survey.entity.MarineJirDetails;
import java.util.Optional;

@Repository
public interface MarineJirDetailsRepo extends JpaRepository<MarineJirDetails, Long> {
    Optional<MarineJirDetails> findByCattleIntimationGenId(Long cattleIntimationGenId);
}
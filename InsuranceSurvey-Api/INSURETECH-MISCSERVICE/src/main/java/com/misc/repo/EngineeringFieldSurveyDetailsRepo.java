package com.misc.repo;


import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.misc.entity.EngineeringFieldSurveyDetails;

@Repository
public interface EngineeringFieldSurveyDetailsRepo extends JpaRepository<EngineeringFieldSurveyDetails, Long> {

    Optional<EngineeringFieldSurveyDetails> findByCattleIntimationGenId(Long cattleIntimationGenId);

    void deleteByCattleIntimationGenId(Long cattleIntimationGenId);
}
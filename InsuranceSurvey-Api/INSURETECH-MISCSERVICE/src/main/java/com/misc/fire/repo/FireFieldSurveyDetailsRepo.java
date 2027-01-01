package com.misc.fire.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.fire.entity.FireFieldSurveyDetails;

@Repository
public interface FireFieldSurveyDetailsRepo extends JpaRepository<FireFieldSurveyDetails, Long> {

    Optional<FireFieldSurveyDetails> findByIntimationGenId(Long intimationGenId);
}


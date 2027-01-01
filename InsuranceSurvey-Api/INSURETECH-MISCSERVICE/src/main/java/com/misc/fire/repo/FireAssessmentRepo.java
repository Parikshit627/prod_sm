package com.misc.fire.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.fire.entity.FireAssessment;

@Repository
public interface FireAssessmentRepo extends JpaRepository<FireAssessment, Long> {

    Optional<FireAssessment> findByIntimationGenId(Long intimationGenId);
}


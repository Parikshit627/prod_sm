package com.misc.fire.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.fire.entity.FireAssessmentSheet;

@Repository
public interface FireAssessmentSheetRepo extends JpaRepository<FireAssessmentSheet, Long> {

    List<FireAssessmentSheet> findByIntimationGenId(Long intimationGenId);

    Optional<FireAssessmentSheet> findByIntimationGenIdAndTabName(Long intimationGenId, String tabName);
}


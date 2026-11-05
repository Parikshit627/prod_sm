package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.AiAnalysisHistory;

@Repository
public interface AiAnalysisHistoryRepo extends JpaRepository<AiAnalysisHistory, Long>, JpaSpecificationExecutor<AiAnalysisHistory> {
}
package com.insuretech.survey.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.TotalLossRecommendationTemplate;

@Repository
public interface TotalLossRecommendationTemplateRepository
        extends JpaRepository<TotalLossRecommendationTemplate, Long> {

    Optional<TotalLossRecommendationTemplate>
    findTopByActiveTrueOrderByRecommendationGenIdDesc();
}
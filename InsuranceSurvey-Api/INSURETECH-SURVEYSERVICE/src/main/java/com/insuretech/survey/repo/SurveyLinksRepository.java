package com.insuretech.survey.repo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.SurveyLinks;

@Repository
public interface SurveyLinksRepository extends JpaRepository<SurveyLinks, Long> {

    SurveyLinks findByReferenceNo(String referenceNo);

}
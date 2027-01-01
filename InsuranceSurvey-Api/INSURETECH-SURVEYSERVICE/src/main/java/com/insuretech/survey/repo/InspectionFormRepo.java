package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.InspectionForm;

@Repository
public interface InspectionFormRepo extends JpaRepository<InspectionForm, Long> {

	InspectionForm findByReferenceNo(String referenceNo);
}

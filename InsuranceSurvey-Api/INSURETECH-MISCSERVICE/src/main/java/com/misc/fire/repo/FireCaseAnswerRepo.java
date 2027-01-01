package com.misc.fire.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.fire.entity.FireCaseAnswer;

@Repository
public interface FireCaseAnswerRepo extends JpaRepository<FireCaseAnswer, Long> {

    List<FireCaseAnswer> findByCaseId(Long caseId);

    Optional<FireCaseAnswer> findByCaseIdAndFieldId(Long caseId, String fieldId);

    void deleteByCaseId(Long caseId);
}


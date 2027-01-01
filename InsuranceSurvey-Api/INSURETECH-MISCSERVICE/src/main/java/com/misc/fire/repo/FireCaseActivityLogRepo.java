package com.misc.fire.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.fire.entity.FireCaseActivityLog;

@Repository
public interface FireCaseActivityLogRepo extends JpaRepository<FireCaseActivityLog, Long> {

    List<FireCaseActivityLog> findByCaseIdOrderByOccurredAtDesc(Long caseId);
}


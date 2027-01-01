package com.misc.fire.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.fire.entity.FireCase;

@Repository
public interface FireCaseRepo extends JpaRepository<FireCase, Long> {

    Optional<FireCase> findByIntimationGenId(Long intimationGenId);

    Optional<FireCase> findByReferenceNoAndCompanyGenId(String referenceNo, String companyGenId);
}


package com.misc.fire.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.fire.entity.CompanyRegistered;

@Repository
public interface CompanyRegisteredRepo extends JpaRepository<CompanyRegistered, Long> {

    Optional<CompanyRegistered> findByCompanyGenId(String companyGenId);

    Optional<CompanyRegistered> findFirstByCompanyGenIdOrderByRegisteredIdAsc(String companyGenId);
}


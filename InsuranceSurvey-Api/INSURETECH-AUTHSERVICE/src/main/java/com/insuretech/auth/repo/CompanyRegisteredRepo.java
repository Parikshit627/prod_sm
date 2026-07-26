package com.insuretech.auth.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.insuretech.auth.entity.CompanyRegistered;

public interface CompanyRegisteredRepo extends JpaRepository<com.insuretech.auth.entity.CompanyRegistered, Long> {

	CompanyRegistered findFirstByOrderByRegisteredIdDesc();

	CompanyRegistered findByCompanyGenId(String companyRegGenId);

}

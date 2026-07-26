package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.InsuranceCompanyLogin;

@Repository
public interface InsuranceCompanyLoginRepo extends JpaRepository<InsuranceCompanyLogin,Long>{

	InsuranceCompanyLogin findByCompanyNameAndCompanyGenId(String companyName,String companyGenId);
	
}

package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.AccessToken;

@Repository
public interface AccessTokenRepo extends JpaRepository<AccessToken, Long> {
   
	AccessToken findByCompanyNameAndCompanyGenId(String companyName,String companyGenId);
}

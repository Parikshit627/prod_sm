package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.UserPricingMaster;

@Repository
public interface UserPricingMasterRepo extends JpaRepository<UserPricingMaster, Long>  {
	
	UserPricingMaster findByFeatureCodeAndCompanyGenId(String featureCode,String companyGenId);
	
	@Query(value="SELECT u.token from UserPricingMaster u where u.featureCode =:featureCode and u.companyGenId =:companyGenId")
	Integer findTokenByFeatureCodeAndCompanyGenId(String featureCode,String companyGenId);

}

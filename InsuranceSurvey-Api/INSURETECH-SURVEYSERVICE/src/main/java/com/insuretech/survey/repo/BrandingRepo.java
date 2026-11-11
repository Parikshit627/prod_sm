package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.Branding;

@Repository
public interface BrandingRepo extends JpaRepository<Branding, Long>{
	
	Branding findFirstByIsActiveOrderByBrandingGenIdDesc(Boolean isActive);
	
	Branding findByOrigin(String origin);

}

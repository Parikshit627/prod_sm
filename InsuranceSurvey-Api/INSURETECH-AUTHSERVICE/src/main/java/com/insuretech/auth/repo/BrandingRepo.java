package com.insuretech.auth.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.Branding;

@Repository
public interface BrandingRepo extends JpaRepository<Branding, Long>{
	
	Branding findFirstByIsActiveOrderByBrandingGenIdDesc(Boolean isActive);

}

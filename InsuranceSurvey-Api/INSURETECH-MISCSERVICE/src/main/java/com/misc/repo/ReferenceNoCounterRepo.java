package com.misc.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.entity.ReferenceNoCounter;

@Repository
public interface ReferenceNoCounterRepo extends JpaRepository<ReferenceNoCounter,Long>{
	
	ReferenceNoCounter findByRegCode(String regCode);

	ReferenceNoCounter findByCreatedBy(String companyGenId);

}

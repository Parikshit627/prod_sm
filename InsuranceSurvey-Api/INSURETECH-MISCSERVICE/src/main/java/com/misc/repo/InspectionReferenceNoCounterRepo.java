package com.misc.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.entity.InspectionReferenceNoCounter;

@Repository
public interface InspectionReferenceNoCounterRepo extends JpaRepository<InspectionReferenceNoCounter,Long>{
	
	InspectionReferenceNoCounter findByRegCode(String regCode);

	InspectionReferenceNoCounter findByCompanyGenId(String companyGenId);

}

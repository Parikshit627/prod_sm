package com.misc.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.ConclusionMaster;

public interface ConclusionMasterRepo extends JpaRepository<ConclusionMaster, Long> {
	ConclusionMaster findByNonMotorType(String nonMotorType);

}

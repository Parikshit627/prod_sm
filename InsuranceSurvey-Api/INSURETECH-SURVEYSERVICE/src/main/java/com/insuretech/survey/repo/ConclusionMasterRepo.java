package com.insuretech.survey.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.insuretech.survey.entity.ConclusionMaster;

public interface ConclusionMasterRepo extends JpaRepository<ConclusionMaster, Long> {
	ConclusionMaster findByNonMotorType(String nonMotorType);

}

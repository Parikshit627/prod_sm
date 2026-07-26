package com.insuretech.survey.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.insuretech.survey.entity.CommuncationMaster;

public interface CommunicationMasterRepo extends JpaRepository<CommuncationMaster, Long> {
	CommuncationMaster findByNonMotorType(String nonMotorType);

}

package com.misc.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.CommuncationMaster;

public interface CommunicationMasterRepo extends JpaRepository<CommuncationMaster, Long> {
	CommuncationMaster findByNonMotorType(String nonMotorType);

}

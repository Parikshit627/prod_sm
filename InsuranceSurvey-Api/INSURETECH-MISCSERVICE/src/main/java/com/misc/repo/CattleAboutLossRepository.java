package com.misc.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.cattleAboutLossMaster;



public interface CattleAboutLossRepository extends JpaRepository<cattleAboutLossMaster, Long> {
	cattleAboutLossMaster findByNonMotorType(String nonMotorType);
}

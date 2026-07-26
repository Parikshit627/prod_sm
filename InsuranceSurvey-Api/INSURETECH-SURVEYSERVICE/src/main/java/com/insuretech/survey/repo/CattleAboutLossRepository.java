package com.insuretech.survey.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.insuretech.survey.entity.cattleAboutLossMaster;



public interface CattleAboutLossRepository extends JpaRepository<cattleAboutLossMaster, Long> {
	cattleAboutLossMaster findByNonMotorType(String nonMotorType);
}

package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.CattleLivestockDetail;

@Repository
public interface CattleLivestockDetailRepo extends JpaRepository<CattleLivestockDetail,Long>{
	
	CattleLivestockDetail findByCattleIntimationGenId(Long cattleIntimationGenId);

}

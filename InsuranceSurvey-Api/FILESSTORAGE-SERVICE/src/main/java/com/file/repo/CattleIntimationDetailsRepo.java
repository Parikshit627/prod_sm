package com.file.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.file.entity.CattleIntimationDetails;

@Repository
public interface CattleIntimationDetailsRepo extends JpaRepository<CattleIntimationDetails, Long> {

	CattleIntimationDetails findByReferenceNo(String referenceNo);
	
	CattleIntimationDetails findByAssetDetail(String assetDetail);
	

}

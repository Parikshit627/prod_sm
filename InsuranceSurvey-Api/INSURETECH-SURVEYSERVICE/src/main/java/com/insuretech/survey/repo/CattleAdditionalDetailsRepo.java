package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.CattleAdditionalDetails;

@Repository
public interface CattleAdditionalDetailsRepo extends JpaRepository<CattleAdditionalDetails, Long> {

	// ✅ Correct finder
	CattleAdditionalDetails findByCattleIntimationGenId(Long cattleIntimationGenId);

	// ✅ Optional version
	CattleAdditionalDetails findOptionalByCattleIntimationGenId(Long cattleIntimationGenId);

	// ✅ Exists check
//	boolean existsByCattleIntimationDetails_CattleIntimationGenId(Long cattleIntimationGenId);

	// ✅ Delete query (JPQL entity-path based)
//	@Modifying
//	@Query("""
//			    DELETE FROM CattleAdditionalDetails c
//			    WHERE c.cattleIntimationDetails.cattleIntimationGenId = :cattleIntimationGenId
//			""")
//	int deleteByCattleIntimationGenId(@Param("cattleIntimationGenId") Long cattleIntimationGenId);
}

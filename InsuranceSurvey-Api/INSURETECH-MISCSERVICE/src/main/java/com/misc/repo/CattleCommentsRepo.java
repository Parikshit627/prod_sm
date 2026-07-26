package com.misc.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.misc.entity.CattleComments;
import com.misc.model.CattleCommentsModel;

@Repository
public interface CattleCommentsRepo extends JpaRepository<CattleComments, Long> {

	@Query("""
			   SELECT new com.misc.model.CattleCommentsModel(
			       c.cattleCommentsGenId, c.comments,c.createdByName,c.createdBy,c.createdDtm
			   )
			   FROM CattleComments c
			   WHERE c.cattleIntimationGenId = :cattleIntimationGenId
			""")
	List<CattleCommentsModel> findByCattleIntimationGenId(@Param("cattleIntimationGenId") Long cattleIntimationGenId);

}

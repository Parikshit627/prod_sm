package com.misc.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.misc.entity.InspectionComments;
import com.misc.model.InspectionCommentsModel;

@Repository
public interface InspectionCommentsRepo extends JpaRepository<InspectionComments, Long> {

	    @Query("""
	           SELECT new com.misc.model.InspectionCommentsModel(
	               c.inspectionCommentsGenId,
	               c.comments,
	               c.createdByName,
	               c.createdBy,
	               c.createdDtm
	           )
	           FROM InspectionComments c
	           WHERE c.inspectionGenId = :inspectionGenId
	           """)
	    List<InspectionCommentsModel> findByInspectionGenId(
	            @Param("inspectionGenId") Long inspectionGenId);

}

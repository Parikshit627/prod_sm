package com.misc.repo;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.misc.entity.CattleIntimationDetails;
import com.misc.model.MarineDashboardModel;

public interface MarineDashboardRepo extends JpaRepository<CattleIntimationDetails, Long>  {
	@Query("""
			SELECT new com.misc.model.MarineDashboardModel(
			    c.cattleIntimationGenId,
    c.referenceNo,
    c.dateIntimation,
    c.dateLoss,
    c.placeLoss,
    c.assetDetail,
    c.policyNo,
    c.claimNo,
    c.insurer,
    c.insurerName,
    c.workshopName,
    c.estimatedAmount,
    c.provisionalAmount,
    c.branch,
    c.surveyor,
    c.backOfficer,
    c.createdBy,
    c.currentStatus,
    c.assignTo,
    s.description,
    c.createdDtm,
    c.nonMotorType,
    mi.origin,
    mi.destination,
    ma.netAssessment
			)

			FROM CattleIntimationDetails c

			LEFT JOIN Status s
			ON s.statusId=c.currentStatus

			LEFT JOIN MarineIncidentDetails mi
			ON mi.cattleIntimationGenId=c.cattleIntimationGenId

			LEFT JOIN MarineAssessment ma
			ON ma.cattleIntimationGenId=c.cattleIntimationGenId

			WHERE c.companyGenId=:companyGenId
			AND LOWER(c.nonMotorType)='marine'

			ORDER BY c.cattleIntimationGenId DESC
			""")
			Page<MarineDashboardModel> findMarineDashboard(
			    @Param("companyGenId") String companyGenId,
			    Pageable pageable
			);

	
	@Query(
		    value = """
		        SELECT new com.misc.model.MarineDashboardModel(
		        c.cattleIntimationGenId,
    c.referenceNo,
    c.dateIntimation,
    c.dateLoss,
    c.placeLoss,
    c.assetDetail,
    c.policyNo,
    c.claimNo,
    c.insurer,
    c.insurerName,
    c.workshopName,
    c.estimatedAmount,
    c.provisionalAmount,
    c.branch,
    c.surveyor,
    c.backOfficer,
    c.createdBy,
    c.currentStatus,
    c.assignTo,
    s.description,
    c.createdDtm,
    c.nonMotorType,
    mi.origin,
    mi.destination,
    ma.netAssessment
			    
		        )
		        FROM CattleIntimationDetails c
		        LEFT JOIN Status s
		            ON s.statusId = c.currentStatus
		        LEFT JOIN MarineIncidentDetails mi
		            ON mi.cattleIntimationGenId = c.cattleIntimationGenId
		        LEFT JOIN MarineAssessment ma
		            ON ma.cattleIntimationGenId = c.cattleIntimationGenId
		        WHERE c.assignTo = :assignTo
		          AND c.companyGenId = :companyGenId
		          AND LOWER(c.nonMotorType) = 'marine'
		        ORDER BY c.cattleIntimationGenId DESC
		    """,
		    countQuery = """
		        SELECT COUNT(c)
		        FROM CattleIntimationDetails c
		        WHERE c.assignTo = :assignTo
		          AND c.companyGenId = :companyGenId
		          AND LOWER(c.nonMotorType) = 'marine'
		    """
		)
		Page<MarineDashboardModel> findMarineDashboardByAssignTo(
		        @Param("assignTo") String assignTo,
		        @Param("companyGenId") String companyGenId,
		        Pageable pageable);
}

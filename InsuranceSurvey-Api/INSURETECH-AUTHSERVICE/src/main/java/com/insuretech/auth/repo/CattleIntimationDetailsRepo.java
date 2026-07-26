package com.insuretech.auth.repo;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.CattleIntimationDetails;
import com.insuretech.auth.model.CattleDashboardModel;

@Repository
public interface CattleIntimationDetailsRepo extends JpaRepository<CattleIntimationDetails, Long> {

	CattleIntimationDetails findByReferenceNo(String referenceNo);

	@Query(
		    value = """
		        SELECT new com.insuretech.auth.model.CattleDashboardModel(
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
		            c.insuredName,
		            c.companyGenId
		        )
		        FROM CattleIntimationDetails c
		        LEFT JOIN Status s 
		            ON s.statusId = c.currentStatus
		        WHERE c.surveyorEmail = :surveyorEmail
		          AND c.companyGenId = :companyGenId
		        ORDER BY c.cattleIntimationGenId DESC
		    """
		)
	List<CattleDashboardModel> findCattleDashboardBySurveyor(@Param("surveyorEmail") String surveyorEmail, @Param("companyGenId") String companyGenId);

	@Query(
		    value = """
		        SELECT new com.insuretech.auth.model.CattleDashboardModel(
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
		            c.insuredName,
		            c.companyGenId
		        )
		        FROM CattleIntimationDetails c
		        LEFT JOIN Status s 
		            ON s.statusId = c.currentStatus
		        WHERE c.companyGenId = :companyGenId
		        ORDER BY c.cattleIntimationGenId DESC
		    """,
		    countQuery = """
		        SELECT COUNT(c)
		        FROM CattleIntimationDetails c
		        WHERE c.companyGenId = :companyGenId
		    """
		)
	Page<CattleDashboardModel> findCattleDashboard(@Param("companyGenId") String companyGenId, Pageable pageable);
	long countByCurrentStatus(int status);

}

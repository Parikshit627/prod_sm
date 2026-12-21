package com.misc.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.misc.entity.InspectionForm;
import com.misc.model.InspectionDashboardModel;

public interface InspectionRepo extends JpaRepository<InspectionForm, Long>{

	
	@Query(
		    value = """
		        SELECT new com.misc.model.InspectionDashboardModel(
		            i.InspectionGenId,
		            i.referenceNo,
		            i.assignmentDate,
		            i.assignmentTime,
		            i.caseType,
		            i.assignmentSource,
		            i.vehicleCategory,
		            i.assigningBank,
		            i.assigningBankName,
		            i.ownerName,
		            i.ownerPhone,
		            i.registrationNumber,
		            i.make,
		            i.model,
		            i.branch,
		            i.surveyor,
		            i.backOfficer,
		            i.createdBy,
		            i.currentStatus,
		            s.description,
		            i.createdDtm
		        )
		        FROM InspectionForm i
		        LEFT JOIN Status s
		            ON s.statusId = i.currentStatus
		        WHERE i.companyGenId = :companyGenId
		        ORDER BY i.InspectionGenId DESC
		        """,
		    countQuery = """
		        SELECT COUNT(i)
		        FROM InspectionForm i
		        WHERE i.companyGenId = :companyGenId
		        """
		)
		Page<InspectionDashboardModel> findInspectionDashboard(
		        @Param("companyGenId") String companyGenId,
		        Pageable pageable);
	
	//kishore start 10-12-2026
	InspectionForm findByReferenceNo(String referenceNo);
	//kishore end 10-12-2026
}

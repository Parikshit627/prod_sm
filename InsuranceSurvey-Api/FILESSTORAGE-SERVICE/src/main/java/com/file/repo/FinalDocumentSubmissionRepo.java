package com.file.repo;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.file.entity.FinalDocumentSubmission;

@Repository
public interface FinalDocumentSubmissionRepo extends JpaRepository<FinalDocumentSubmission, Long>{

	List<FinalDocumentSubmission> findByCompanyGenIdAndAndInsurenceGenIdAndDocName(String companyGenId,Long insurenceGenId,String docName);
//	@Query("""
//		    SELECT f
//		    FROM FinalDocumentSubmission f
//		    WHERE f.insurenceGenId = :insurenceGenId
//		    AND (:companyGenId IS NULL OR :companyGenId = '' OR f.companyGenId = :companyGenId)
//		    AND LOWER(f.vehicleNumber) = LOWER(:vehicleNumber)
//		    """)
//		List<FinalDocumentSubmission> findByInsurenceGenIdAndCompanyGenIdAndVehicleNumberIgnoreCase(
//		    @Param("insurenceGenId") Long insurenceGenId,
//		    @Param("companyGenId") String companyGenId,
//		    @Param("vehicleNumber") String vehicleNumber
//		);
	
	@Query("""
		    SELECT f
		    FROM FinalDocumentSubmission f
		    WHERE f.insurenceGenId = :insurenceGenId
		    AND (:companyGenId IS NULL OR :companyGenId = '' OR f.companyGenId = :companyGenId)
		    AND LOWER(f.vehicleNumber) LIKE LOWER(CONCAT('%', :vehicleNumber, '%'))
		    """)
		List<FinalDocumentSubmission> findByInsurenceGenIdAndCompanyGenIdAndVehicleNumberLikeIgnoreCase(
		    @Param("insurenceGenId") Long insurenceGenId,
		    @Param("companyGenId") String companyGenId,
		    @Param("vehicleNumber") String vehicleNumber
		);

	Optional<FinalDocumentSubmission> findByDocUuid(String docUuid);
	Optional<FinalDocumentSubmission> findByDocumentIdAndInsurenceGenId(Long documentId, Long insurenceGenId);
	
	@Query(value="Select f.docName as docName , f.docUuid as docUuid from FinalDocumentSubmission f WHERE f.companyGenId = :companyGenId AND f.insurenceGenId = :insurenceGenId")
	List<Map<String,Object>> findByCompanyGenIdAndAndInsurenceGenId(Long insurenceGenId,String companyGenId);
	
	@Query(value="Select f from FinalDocumentSubmission f WHERE f.companyGenId = :companyGenId AND f.insurenceGenId = :insurenceGenId")
	List<FinalDocumentSubmission> findDoc(Long insurenceGenId,String companyGenId);
	
	@Query(value="Select f from FinalDocumentSubmission f where f.insurenceGenId >= :startId AND f.insurenceGenId <= :endId order by f.insurenceGenId")
	List<FinalDocumentSubmission> findDoc2(Long startId,Long endId);
	
	@Query("SELECT f FROM FinalDocumentSubmission f WHERE f.documentId IN :documentIds ORDER BY f.insurenceGenId")
	List<FinalDocumentSubmission> findDoc3(@Param("documentIds") List<String> documentIds);
	
	@Query("SELECT f.docUuid,f.docName  FROM FinalDocumentSubmission f WHERE f.referenceNo = :referenceNo  and f.uploadType = :uploadType ")
	List<Object[]> findByReferenceNoAndUploadType(@Param("referenceNo") String referenceNo,@Param("uploadType") String uploadType);
	
	@Query("SELECT f.docUuid as docUuid ,f.docName as docName  FROM FinalDocumentSubmission f WHERE f.referenceNo = :referenceNo  and f.docUuid = :docUuid ")
	Map<String,String> findByReferenceNoAnDocUuid(@Param("referenceNo") String referenceNo,@Param("docUuid") String docUuid);
	
	@Query("SELECT f  FROM FinalDocumentSubmission f WHERE f.referenceNo = :referenceNo  and f.docUuid = :docUuid ")
	FinalDocumentSubmission findByReferenceNoAnUuid(@Param("referenceNo") String referenceNo,@Param("docUuid") String docUuid);

	
	
}

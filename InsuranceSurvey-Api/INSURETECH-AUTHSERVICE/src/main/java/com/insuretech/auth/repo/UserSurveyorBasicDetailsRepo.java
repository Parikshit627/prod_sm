package com.insuretech.auth.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.insuretech.auth.entity.UserSurveyorBasicDetails;

public interface UserSurveyorBasicDetailsRepo extends JpaRepository<UserSurveyorBasicDetails, Long> {

//	List<UserSurveyorBasicDetails> findBySurveyorEmailAndCompanyGenId(String emailId, String companyRegGenId);


	@Query("SELECT u FROM UserSurveyorBasicDetails u " +
		       "WHERE u.surveyorEmail = :email " +
		         "AND u.companyGenId = :companyId " +
		         "AND (u.docSubmitted = false OR u.docSubmitted IS NULL)")
		List<UserSurveyorBasicDetails> findIncompleteDocs(
		    @Param("email") String email,
		    @Param("companyId") String companyId
		);

	@Query("SELECT u FROM UserSurveyorBasicDetails u WHERE u.surveyorEmail = :email AND u.companyGenId = :companyId " +
		       "AND u.selfSurvey = true AND u.currentStatus IN (1, 2, 3, 4) ORDER BY u.insuranceClaimId DESC")
		List<UserSurveyorBasicDetails> findBySurveyorEmailAndCompanyGenIdAndSelfSurveyAndCurrentStatusInOrderByInsuranceClaimIdDesc(
		       @Param("email") String userName, @Param("companyId") String companyRegGenId);
	
	long countByCurrentStatus(int status);

}

package com.insuretech.survey.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Pageable;

import com.insuretech.survey.entity.UserSurveyorBasicDetails;

public interface AnalyticDashboardDataRepository
        extends JpaRepository<UserSurveyorBasicDetails, Long> {

    @Query(value =
            "SELECT "
                    + "u.insurance_claim_id,"
                    + "u.claim_no,"
                    + "u.policy_no,"
                    + "u.current_status,"
                    + "st.description AS status_description,"
                    + "u.created_date,"
                    + "u.update_date,"
                    + "u.date_of_loss,"
                    + "u.date_of_intimation,"
                    + "u.branch_id,"
                    + "u.insurer_name,"
                    + "u.insured_name,"
                    + "u.reference_no,"
                    + "u.deputing_office_name,"
                    + "u.survey_type,"
                    + "u.created_by,"
                    
                    + "s.reg_id AS surveyor_reg_id,"
                    + "s.user_name AS surveyor_user_name,"
                    + "s.full_name AS surveyor_name,"
                    + "s.email_id AS surveyor_email,"
                    + "s.role_id AS surveyor_role,"

                    + "b.reg_id AS backoffice_reg_id,"
                    + "b.user_name AS backoffice_user_name,"
                    + "b.full_name AS backoffice_name,"
                    + "b.email_id AS backoffice_email,"
                    + "b.role_id AS backoffice_role,"

                    + "i.reg_id AS initiator_reg_id,"
                    + "i.user_name AS initiator_user_name,"
                    + "i.full_name AS initiator_name,"
                    + "i.email_id AS initiator_email,"
                    + "i.role_id AS initiator_role "

                    + "FROM insuredb.user_surveyor_basic_details u "
                    
                    + "LEFT JOIN insuredb.status st "
                    + "ON st.status_id = u.current_status "

                    + "LEFT JOIN insuredb.registered s "
                    + "ON LOWER(TRIM(s.email_id)) = LOWER(TRIM(u.surveyor_email)) "

                    + "LEFT JOIN insuredb.registered b "
                    + "ON LOWER(TRIM(b.email_id)) = LOWER(TRIM(u.assign_to)) "

                    + "LEFT JOIN insuredb.registered i "
                    + "ON LOWER(TRIM(i.email_id)) = LOWER(TRIM(u.created_by)) "

                    + "WHERE u.company_gen_id = :companyGenId "

                    + "ORDER BY u.created_date DESC",

            nativeQuery = true)

    List<Object[]> getAnalyticDashboardData(
            @Param("companyGenId") String companyGenId);
    
    @Query(value =
            "SELECT "
                    + "u.insurance_claim_id,"
                    + "u.claim_no,"
                    + "u.policy_no,"
                    + "u.current_status,"
                    + "st.description AS status_description,"
                    + "u.created_date,"
                    + "u.update_date,"
                    + "u.date_of_loss,"
                    + "u.date_of_intimation,"
                    + "u.branch_id,"
                    + "u.insurer_name,"
                    + "u.insured_name,"
                    + "u.reference_no,"
                    + "u.deputing_office_name,"
                    + "u.survey_type,"
                    + "u.created_by,"

                    + "s.reg_id AS surveyor_reg_id,"
                    + "s.user_name AS surveyor_user_name,"
                    + "s.full_name AS surveyor_name,"
                    + "s.email_id AS surveyor_email,"
                    + "s.role_id AS surveyor_role,"

                    + "b.reg_id AS backoffice_reg_id,"
                    + "b.user_name AS backoffice_user_name,"
                    + "b.full_name AS backoffice_name,"
                    + "b.email_id AS backoffice_email,"
                    + "b.role_id AS backoffice_role,"

                    + "i.reg_id AS initiator_reg_id,"
                    + "i.user_name AS initiator_user_name,"
                    + "i.full_name AS initiator_name,"
                    + "i.email_id AS initiator_email,"
                    + "i.role_id AS initiator_role "

                    + "FROM insuredb.user_surveyor_basic_details u "

                    + "LEFT JOIN insuredb.status st "
                    + "ON st.status_id = u.current_status "

                    + "LEFT JOIN insuredb.registered s "
                    + "ON LOWER(TRIM(s.email_id)) = LOWER(TRIM(u.surveyor_email)) "

                    + "LEFT JOIN insuredb.registered b "
                    + "ON LOWER(TRIM(b.email_id)) = LOWER(TRIM(u.assign_to)) "

                    + "LEFT JOIN insuredb.registered i "
                    + "ON LOWER(TRIM(i.email_id)) = LOWER(TRIM(u.created_by)) "

                    + "WHERE u.company_gen_id IN (:companyGenIds) "
                    + "AND u.insurer_abbreviation = :insurerAbbreviation "

                    + "ORDER BY u.created_date DESC",

            nativeQuery = true)

    List<Object[]> getAnalyticDashboardDataByInsurer(
            @Param("insurerAbbreviation") String insurerAbbreviation,
            @Param("companyGenIds") List<String> companyGenIds);


 // Insurer Analytics - Fetch paginated records without duplicate JOIN rows
 @Query(value =
         "SELECT "
                 + "u.insurance_claim_id,"
                 + "u.claim_no,"
                 + "u.policy_no,"
                 + "u.current_status,"
                 + "st.description AS status_description,"
                 + "u.created_date,"
                 + "u.update_date,"
                 + "u.date_of_loss,"
                 + "u.date_of_intimation,"
                 + "u.branch_id,"
                 + "u.insurer_name,"
                 + "u.insured_name,"
                 + "u.reference_no,"
                 + "u.deputing_office_name,"
                 + "u.survey_type,"
                 + "u.created_by,"
                 + "s.reg_id AS surveyor_reg_id,"
                 + "s.user_name AS surveyor_user_name,"
                 + "s.full_name AS surveyor_name,"
                 + "s.email_id AS surveyor_email,"
                 + "s.role_id AS surveyor_role,"
                 + "b.reg_id AS backoffice_reg_id,"
                 + "b.user_name AS backoffice_user_name,"
                 + "b.full_name AS backoffice_name,"
                 + "b.email_id AS backoffice_email,"
                 + "b.role_id AS backoffice_role,"
                 + "i.reg_id AS initiator_reg_id,"
                 + "i.user_name AS initiator_user_name,"
                 + "i.full_name AS initiator_name,"
                 + "i.email_id AS initiator_email,"
                 + "i.role_id AS initiator_role "
                 + "FROM insuredb.user_surveyor_basic_details u "
                 + "LEFT JOIN insuredb.status st "
                 + "ON st.status_id = u.current_status "

                 + "LEFT JOIN LATERAL ("
                 + "SELECT r.* FROM insuredb.registered r "
                 + "WHERE LOWER(TRIM(r.email_id)) = LOWER(TRIM(u.surveyor_email)) "
                 + "ORDER BY r.reg_id ASC LIMIT 1"
                 + ") s ON TRUE "

                 + "LEFT JOIN LATERAL ("
                 + "SELECT r.* FROM insuredb.registered r "
                 + "WHERE LOWER(TRIM(r.email_id)) = LOWER(TRIM(u.assign_to)) "
                 + "ORDER BY r.reg_id ASC LIMIT 1"
                 + ") b ON TRUE "

                 + "LEFT JOIN LATERAL ("
                 + "SELECT r.* FROM insuredb.registered r "
                 + "WHERE LOWER(TRIM(r.email_id)) = LOWER(TRIM(u.created_by)) "
                 + "ORDER BY r.reg_id ASC LIMIT 1"
                 + ") i ON TRUE "

                 + "WHERE u.company_gen_id IN (:companyGenIds) "
                 + "AND u.insurer_abbreviation = :insurerAbbreviation "
                 + "ORDER BY u.created_date DESC, u.insurance_claim_id DESC",
         nativeQuery = true)
 List<Object[]> getAnalyticDashboardDataByInsurerPaginated(
         @Param("insurerAbbreviation") String insurerAbbreviation,
         @Param("companyGenIds") List<String> companyGenIds,
         Pageable pageable);



    // Insurer Analytics - Total record count
    @Query(value =
            "SELECT COUNT(DISTINCT u.insurance_claim_id) "
                    + "FROM insuredb.user_surveyor_basic_details u "
                    + "WHERE u.company_gen_id IN (:companyGenIds) "
                    + "AND u.insurer_abbreviation = :insurerAbbreviation",
            nativeQuery = true)
    long countAnalyticDashboardDataByInsurer(
            @Param("insurerAbbreviation") String insurerAbbreviation,
            @Param("companyGenIds") List<String> companyGenIds);


 // Insurer Analytics - Search across all records with pagination
 @Query(value =
         "SELECT "
                 + "u.insurance_claim_id,"
                 + "u.claim_no,"
                 + "u.policy_no,"
                 + "u.current_status,"
                 + "st.description AS status_description,"
                 + "u.created_date,"
                 + "u.update_date,"
                 + "u.date_of_loss,"
                 + "u.date_of_intimation,"
                 + "u.branch_id,"
                 + "u.insurer_name,"
                 + "u.insured_name,"
                 + "u.reference_no,"
                 + "u.deputing_office_name,"
                 + "u.survey_type,"
                 + "u.created_by,"
                 + "s.reg_id AS surveyor_reg_id,"
                 + "s.user_name AS surveyor_user_name,"
                 + "s.full_name AS surveyor_name,"
                 + "s.email_id AS surveyor_email,"
                 + "s.role_id AS surveyor_role,"
                 + "b.reg_id AS backoffice_reg_id,"
                 + "b.user_name AS backoffice_user_name,"
                 + "b.full_name AS backoffice_name,"
                 + "b.email_id AS backoffice_email,"
                 + "b.role_id AS backoffice_role,"
                 + "i.reg_id AS initiator_reg_id,"
                 + "i.user_name AS initiator_user_name,"
                 + "i.full_name AS initiator_name,"
                 + "i.email_id AS initiator_email,"
                 + "i.role_id AS initiator_role "
                 + "FROM insuredb.user_surveyor_basic_details u "
                 + "LEFT JOIN insuredb.status st "
                 + "ON st.status_id = u.current_status "
                 + "LEFT JOIN LATERAL ("
                 + "SELECT r.* FROM insuredb.registered r "
                 + "WHERE LOWER(TRIM(r.email_id)) = LOWER(TRIM(u.surveyor_email)) "
                 + "ORDER BY r.reg_id ASC LIMIT 1"
                 + ") s ON TRUE "
                 + "LEFT JOIN LATERAL ("
                 + "SELECT r.* FROM insuredb.registered r "
                 + "WHERE LOWER(TRIM(r.email_id)) = LOWER(TRIM(u.assign_to)) "
                 + "ORDER BY r.reg_id ASC LIMIT 1"
                 + ") b ON TRUE "
                 + "LEFT JOIN LATERAL ("
                 + "SELECT r.* FROM insuredb.registered r "
                 + "WHERE LOWER(TRIM(r.email_id)) = LOWER(TRIM(u.created_by)) "
                 + "ORDER BY r.reg_id ASC LIMIT 1"
                 + ") i ON TRUE "
                 + "WHERE u.company_gen_id IN (:companyGenIds) "
                 + "AND u.insurer_abbreviation = :insurerAbbreviation "
                 + "AND (:insuredName = '' OR LOWER(COALESCE(u.insured_name, '')) LIKE LOWER(CONCAT('%', :insuredName, '%'))) "
                 + "AND (:claimNo = '' OR LOWER(COALESCE(u.claim_no, '')) LIKE LOWER(CONCAT('%', :claimNo, '%'))) "
                 + "AND (:policyNo = '' OR LOWER(COALESCE(u.policy_no, '')) LIKE LOWER(CONCAT('%', :policyNo, '%'))) "
                 + "AND (:referenceNo = '' OR LOWER(COALESCE(u.reference_no, '')) LIKE LOWER(CONCAT('%', :referenceNo, '%'))) "
                 + "ORDER BY u.created_date DESC, u.insurance_claim_id DESC",
         nativeQuery = true)
 List<Object[]> searchInsurerAnalyticsPaginated(
         @Param("insurerAbbreviation") String insurerAbbreviation,
         @Param("companyGenIds") List<String> companyGenIds,
         @Param("insuredName") String insuredName,
         @Param("claimNo") String claimNo,
         @Param("policyNo") String policyNo,
         @Param("referenceNo") String referenceNo,
         Pageable pageable);


 // Insurer Analytics - Search result count
 @Query(value =
         "SELECT COUNT(DISTINCT u.insurance_claim_id) "
                 + "FROM insuredb.user_surveyor_basic_details u "
                 + "WHERE u.company_gen_id IN (:companyGenIds) "
                 + "AND u.insurer_abbreviation = :insurerAbbreviation "
                 + "AND (:insuredName = '' OR LOWER(COALESCE(u.insured_name, '')) LIKE LOWER(CONCAT('%', :insuredName, '%'))) "
                 + "AND (:claimNo = '' OR LOWER(COALESCE(u.claim_no, '')) LIKE LOWER(CONCAT('%', :claimNo, '%'))) "
                 + "AND (:policyNo = '' OR LOWER(COALESCE(u.policy_no, '')) LIKE LOWER(CONCAT('%', :policyNo, '%'))) "
                 + "AND (:referenceNo = '' OR LOWER(COALESCE(u.reference_no, '')) LIKE LOWER(CONCAT('%', :referenceNo, '%')))",
         nativeQuery = true)
 long countSearchInsurerAnalytics(
         @Param("insurerAbbreviation") String insurerAbbreviation,
         @Param("companyGenIds") List<String> companyGenIds,
         @Param("insuredName") String insuredName,
         @Param("claimNo") String claimNo,
         @Param("policyNo") String policyNo,
         @Param("referenceNo") String referenceNo);

}
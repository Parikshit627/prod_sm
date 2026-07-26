package com.insuretech.survey.repo;



import com.insuretech.survey.entity.OrientalDocumentDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OrientalDocumentDetailsRepo extends JpaRepository<OrientalDocumentDetails, Long> {
    List<OrientalDocumentDetails> findByInsuranceClaimId(Long insuranceClaimId);
    List<OrientalDocumentDetails> findByInsuranceClaimIdAndStatus(Long insuranceClaimId, String status);
}
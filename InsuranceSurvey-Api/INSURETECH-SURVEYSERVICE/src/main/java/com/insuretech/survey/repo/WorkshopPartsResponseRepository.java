package com.insuretech.survey.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.WorkshopPartsResponse;

@Repository
public interface WorkshopPartsResponseRepository extends JpaRepository<WorkshopPartsResponse, Long> {

    List<WorkshopPartsResponse> findByCompanyGenIdAndInsurenceGenIdAndReferenceNoAndAssetNumberOrderBySrNoAsc(
            String companyGenId,
            Long insurenceGenId,
            String referenceNo,
            String assetNumber
    );

    Optional<WorkshopPartsResponse> findByCompanyGenIdAndInsurenceGenIdAndReferenceNoAndAssetNumberAndSrNo(
            String companyGenId,
            Long insurenceGenId,
            String referenceNo,
            String assetNumber,
            Integer srNo
    );

}
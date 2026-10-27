package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.ilaform;

@Repository
public interface ilaFormRepository extends JpaRepository<ilaform, Long> {

    ilaform findByCompanyGenIdAndInsurenceGenIdAndReferenceNoAndAsset(
            String companyGenId,
            Long insurenceGenId,
            String referenceNo,
            String assetNumber
    );
}

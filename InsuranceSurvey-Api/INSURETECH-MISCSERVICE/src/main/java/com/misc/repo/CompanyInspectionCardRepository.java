
package com.misc.repo;

import com.misc.entity.CompanyInspectionCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompanyInspectionCardRepository
        extends JpaRepository<CompanyInspectionCard, Long> {

    List<CompanyInspectionCard>
        findByInspectionGenIdAndCompanyGenIdAndCardTypeIgnoreCaseAndIsActiveTrue(
            Long inspectionGenId,
            String companyGenId,
            String cardType
        );

    void deleteByInspectionGenIdAndCompanyGenIdAndCardTypeIgnoreCase(
        Long inspectionGenId,
        String companyGenId,
        String cardType
    );
}

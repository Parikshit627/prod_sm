
package com.misc.repo;

import com.misc.entity.CompanyInspectionCardMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompanyInspectionCardMasterRepository
        extends JpaRepository<CompanyInspectionCardMaster, Long> {

    List<CompanyInspectionCardMaster>
        findByCompanyGenIdAndCardTypeIgnoreCaseAndIsActiveTrueOrderByDisplayOrderAsc(
            String companyGenId,
            String cardType
        );

    boolean existsByCompanyGenIdAndCardTypeIgnoreCaseAndIsActiveTrue(
        String companyGenId,
        String cardType
    );
}

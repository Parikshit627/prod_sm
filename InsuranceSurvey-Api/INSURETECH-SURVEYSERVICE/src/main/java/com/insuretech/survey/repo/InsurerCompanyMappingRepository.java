
package com.insuretech.survey.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.InsurerCompanyMapping;

@Repository
public interface InsurerCompanyMappingRepository
        extends JpaRepository<InsurerCompanyMapping, Long> {

    List<InsurerCompanyMapping>
        findByInsurerAbbreviationIgnoreCase(String insurerAbbreviation);
}

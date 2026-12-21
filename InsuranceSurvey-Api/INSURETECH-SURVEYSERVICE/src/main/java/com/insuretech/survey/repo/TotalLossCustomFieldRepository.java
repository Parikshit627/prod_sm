
package com.insuretech.survey.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.insuretech.survey.entity.TotalLossCustomField;

public interface TotalLossCustomFieldRepository
        extends JpaRepository<TotalLossCustomField, Long> {

    List<TotalLossCustomField> findByReferenceNo(String referenceNo);

}

package com.insuretech.survey.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.insuretech.survey.entity.TotalLoss;

public interface TotalLossRepository extends JpaRepository<TotalLoss, Long> {

    Optional<TotalLoss> findByReferenceNo(String referenceNo);
    void deleteByReferenceNo(String referenceNo);

}
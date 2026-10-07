package com.insuretech.survey.repo;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.RiReport;

@Repository
public interface RIReportRepository extends JpaRepository<RiReport, Long> {

    RiReport findByReferenceNo(String referenceNo);

}
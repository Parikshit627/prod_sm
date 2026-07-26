package com.misc.repo;

import com.misc.entity.InspectionFieldMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InspectionFieldMasterRepository extends JpaRepository<InspectionFieldMaster, Long> {
}
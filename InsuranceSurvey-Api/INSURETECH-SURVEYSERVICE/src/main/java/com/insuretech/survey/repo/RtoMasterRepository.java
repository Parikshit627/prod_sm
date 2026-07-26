package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.RtoMaster;

@Repository
public interface RtoMasterRepository extends JpaRepository<RtoMaster, Long>{

	RtoMaster findByRtoCode(String rtoCode);
}

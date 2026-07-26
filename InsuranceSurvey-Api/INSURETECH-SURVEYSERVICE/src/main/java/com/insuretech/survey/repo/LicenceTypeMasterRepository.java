package com.insuretech.survey.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.LicenceTypeMaster;

@Repository
public interface LicenceTypeMasterRepository extends JpaRepository<LicenceTypeMaster, Long> {
	List<LicenceTypeMaster> findByIsActive(String isActive);
}
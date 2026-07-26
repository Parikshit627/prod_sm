package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.PolicyTypeMaster;
@Repository
public interface PolicyTypeMasterRepository extends JpaRepository<PolicyTypeMaster, Long> {

}

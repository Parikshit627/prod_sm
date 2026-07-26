package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.StateMaster;

@Repository
public interface StateMasterRepository extends JpaRepository<StateMaster, Long>{

}

package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.FeatureMaster;

@Repository
public interface FeatureMasterRepo extends JpaRepository<FeatureMaster,Long >{
	
	
}

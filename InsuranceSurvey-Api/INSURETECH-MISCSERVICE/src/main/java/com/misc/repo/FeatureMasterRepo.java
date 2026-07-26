package com.misc.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.entity.FeatureMaster;

@Repository
public interface FeatureMasterRepo extends JpaRepository<FeatureMaster,Long >{
	
	
}

package com.insuretech.auth.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.FeatureMaster;

@Repository
public interface FeatureMasterRepo extends JpaRepository<FeatureMaster,Long >{
	
	
}

package com.insuretech.auth.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.UserFeatureOverride;

@Repository
public interface UserFeatureOverrideRepo extends JpaRepository<UserFeatureOverride,Long >{

	List<UserFeatureOverride> findByCompanyGenId(String companyGenId);
}

package com.misc.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.misc.entity.FeatureMaster;
import com.misc.entity.PlanFeatureMapping;

@Repository
public interface PlanFeatureMappingRepo extends JpaRepository<PlanFeatureMapping,Long >{

	@Query("""
			select pfm.feature
			from PlanFeatureMapping pfm
			where pfm.plan.pricingGenId = :planId
			and pfm.feature.isActive = true
			""")
			List<FeatureMaster> getPlanFeatures(Long planId);
	
}

package com.misc.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.PricingMaster;

public interface PricingMasterRepository extends JpaRepository<PricingMaster, Long> {

	List<PricingMaster> findAllByOrderByPriceAsc();
}

package com.insuretech.survey.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.insuretech.survey.entity.PricingMaster;

public interface PricingMasterRepository extends JpaRepository<PricingMaster, Long> {

	List<PricingMaster> findAllByOrderByPriceAsc();
}

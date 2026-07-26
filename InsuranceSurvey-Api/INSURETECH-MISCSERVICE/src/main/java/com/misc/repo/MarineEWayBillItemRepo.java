package com.misc.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.MarineEWayBillItem;

public interface MarineEWayBillItemRepo extends JpaRepository<MarineEWayBillItem, Long> {
	//kishore
    List<MarineEWayBillItem> findByCattleIntimationGenId(Long id);
    void deleteByCattleIntimationGenId(Long id);
}
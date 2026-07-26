package com.misc.repo;


import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.MarineInvoiceItem;

public interface MarineInvoiceItemRepo extends JpaRepository<MarineInvoiceItem, Long> {
	//kishore
    List<MarineInvoiceItem> findByCattleIntimationGenId(Long id);
    void deleteByCattleIntimationGenId(Long id);
}
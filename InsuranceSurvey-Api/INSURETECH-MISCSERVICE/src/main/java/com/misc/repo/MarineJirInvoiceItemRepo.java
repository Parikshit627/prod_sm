package com.misc.repo;


import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.entity.MarineJirInvoiceItem;

@Repository
public interface MarineJirInvoiceItemRepo extends JpaRepository<MarineJirInvoiceItem, Long> {
    List<MarineJirInvoiceItem> findByCattleIntimationGenId(Long cattleIntimationGenId);
    void deleteByCattleIntimationGenId(Long cattleIntimationGenId);
}
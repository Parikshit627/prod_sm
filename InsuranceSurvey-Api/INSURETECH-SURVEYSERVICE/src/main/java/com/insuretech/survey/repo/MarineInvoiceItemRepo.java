package com.insuretech.survey.repo;


import org.springframework.data.jpa.repository.JpaRepository;
import com.insuretech.survey.entity.MarineInvoiceItem;
import java.util.List;

public interface MarineInvoiceItemRepo extends JpaRepository<MarineInvoiceItem, Long> {
	//kishore
    List<MarineInvoiceItem> findByCattleIntimationGenId(Long id);
    void deleteByCattleIntimationGenId(Long id);
}
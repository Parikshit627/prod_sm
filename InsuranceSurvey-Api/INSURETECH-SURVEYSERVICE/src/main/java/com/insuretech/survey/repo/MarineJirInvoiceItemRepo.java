package com.insuretech.survey.repo;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.insuretech.survey.entity.MarineJirInvoiceItem;
import java.util.List;

@Repository
public interface MarineJirInvoiceItemRepo extends JpaRepository<MarineJirInvoiceItem, Long> {
    List<MarineJirInvoiceItem> findByCattleIntimationGenId(Long cattleIntimationGenId);
    void deleteByCattleIntimationGenId(Long cattleIntimationGenId);
}
package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import com.insuretech.survey.entity.MarineEWayBillItem;
import java.util.List;

public interface MarineEWayBillItemRepo extends JpaRepository<MarineEWayBillItem, Long> {
	//kishore
    List<MarineEWayBillItem> findByCattleIntimationGenId(Long id);
    void deleteByCattleIntimationGenId(Long id);
}
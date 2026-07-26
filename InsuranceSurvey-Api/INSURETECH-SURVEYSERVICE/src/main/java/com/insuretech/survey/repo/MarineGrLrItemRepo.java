package com.insuretech.survey.repo;


import org.springframework.data.jpa.repository.JpaRepository;
import com.insuretech.survey.entity.MarineGrLrItem;
import java.util.List;

public interface MarineGrLrItemRepo extends JpaRepository<MarineGrLrItem, Long> {
	//kishore
    List<MarineGrLrItem> findByCattleIntimationGenId(Long id);
    void deleteByCattleIntimationGenId(Long id);
}
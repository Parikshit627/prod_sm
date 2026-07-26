package com.misc.repo;


import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.MarineGrLrItem;

public interface MarineGrLrItemRepo extends JpaRepository<MarineGrLrItem, Long> {
	//kishore
    List<MarineGrLrItem> findByCattleIntimationGenId(Long id);
    void deleteByCattleIntimationGenId(Long id);
}
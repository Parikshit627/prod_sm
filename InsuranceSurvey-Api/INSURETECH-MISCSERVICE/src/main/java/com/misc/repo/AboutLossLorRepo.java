package com.misc.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.AboutLossLor;

public interface AboutLossLorRepo extends JpaRepository<AboutLossLor, Long> {
    List<AboutLossLor> findByCattleIntimationGenId(Long id);
    void deleteByCattleIntimationGenId(Long id); 
}

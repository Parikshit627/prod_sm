package com.insuretech.survey.repo;

import com.insuretech.survey.entity.AboutLossLor;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AboutLossLorRepo extends JpaRepository<AboutLossLor, Long> {
    List<AboutLossLor> findByCattleIntimationGenId(Long id);
    void deleteByCattleIntimationGenId(Long id); 
}

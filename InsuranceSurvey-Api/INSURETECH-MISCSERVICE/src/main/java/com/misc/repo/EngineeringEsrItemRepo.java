package com.misc.repo;


import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.misc.entity.EngineeringEsrItem;

@Repository
public interface EngineeringEsrItemRepo extends JpaRepository<EngineeringEsrItem, Long> {
    List<EngineeringEsrItem> findByCattleIntimationGenId(Long cattleIntimationGenId);
    void deleteByCattleIntimationGenId(Long cattleIntimationGenId);
}
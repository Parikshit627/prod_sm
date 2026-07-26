package com.misc.repo;


import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.entity.MarineJirDetails;

@Repository
public interface MarineJirDetailsRepo extends JpaRepository<MarineJirDetails, Long> {
    Optional<MarineJirDetails> findByCattleIntimationGenId(Long cattleIntimationGenId);
}
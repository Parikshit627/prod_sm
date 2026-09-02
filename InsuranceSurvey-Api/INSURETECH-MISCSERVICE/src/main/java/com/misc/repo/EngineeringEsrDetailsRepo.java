package com.misc.repo;


import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.misc.entity.EngineeringEsrDetails;

@Repository
public interface EngineeringEsrDetailsRepo extends JpaRepository<EngineeringEsrDetails, Long> {
    Optional<EngineeringEsrDetails> findByCattleIntimationGenId(Long cattleIntimationGenId);
}
package com.misc.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.entity.AnnexureCoverPage;

@Repository
public interface AnnexureCoverPageRepo extends JpaRepository<AnnexureCoverPage, Long> {
    Optional<AnnexureCoverPage> findByCattleIntimationGenId(Long cattleIntimationGenId);
}

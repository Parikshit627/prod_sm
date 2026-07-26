package com.insuretech.survey.repo;

import com.insuretech.survey.entity.AnnexureCoverPage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface AnnexureCoverPageRepo extends JpaRepository<AnnexureCoverPage, Long> {
    Optional<AnnexureCoverPage> findByCattleIntimationGenId(Long cattleIntimationGenId);
}

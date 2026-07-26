package com.misc.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.entity.CattleAnnexureChecklist;

@Repository
public interface CattleAnnexureChecklistRepo extends JpaRepository<CattleAnnexureChecklist, Long> {

	CattleAnnexureChecklist findByCattleIntimationGenId(Long cattleIntimationGenId);

}

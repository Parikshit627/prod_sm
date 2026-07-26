package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.CattleAnnexureChecklist;

@Repository
public interface CattleAnnexureChecklistRepo extends JpaRepository<CattleAnnexureChecklist, Long> {

	CattleAnnexureChecklist findByCattleIntimationGenId(Long cattleIntimationGenId);

}

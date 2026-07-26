package com.insuretech.survey.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.CattleCoordinates;
import com.insuretech.survey.model.CattleCoordinatesModel;

@Repository
public interface CattleCoordinatesRepo extends JpaRepository<CattleCoordinates,Long>{
	
	List<CattleCoordinates> findByCattleIntimationGenId(Long cattleIntimationGenId);	
	

}

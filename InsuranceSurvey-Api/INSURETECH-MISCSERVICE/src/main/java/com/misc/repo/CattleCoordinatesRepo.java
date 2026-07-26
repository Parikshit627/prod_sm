package com.misc.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.entity.CattleCoordinates;

@Repository
public interface CattleCoordinatesRepo extends JpaRepository<CattleCoordinates,Long>{
	
	List<CattleCoordinates> findByCattleIntimationGenId(Long cattleIntimationGenId);	
	

}

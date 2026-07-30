package com.insuretech.auth.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.insuretech.auth.entity.Efficiency;

public interface EfficiencyRepo extends JpaRepository<Efficiency, Long> {

	List<Efficiency> findByUserNameOrderByEfficiencyIdDesc(String userName);
	
	Efficiency findTopByUserNameOrderByEfficiencyIdDesc(String userName);

}

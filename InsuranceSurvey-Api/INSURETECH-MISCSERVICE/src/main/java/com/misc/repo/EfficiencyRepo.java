package com.misc.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.misc.entity.Efficiency;

public interface EfficiencyRepo extends JpaRepository<Efficiency, Long> {

	Efficiency findByUserName(String lowerCase);
	
	List<Efficiency> findByUserNameOrderByEfficiencyIdDesc(String userName);
}

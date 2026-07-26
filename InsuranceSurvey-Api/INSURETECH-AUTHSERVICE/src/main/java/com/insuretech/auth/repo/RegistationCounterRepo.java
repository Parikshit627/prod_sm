package com.insuretech.auth.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.RegistationCounter;

@Repository
public interface RegistationCounterRepo extends JpaRepository<RegistationCounter,Long>{

	RegistationCounter findTopByOrderByCounterDesc();
}

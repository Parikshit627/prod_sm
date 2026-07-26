package com.insuretech.auth.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.ReferenceNoCounter;

@Repository
public interface ReferenceNoCounterRepo extends JpaRepository<ReferenceNoCounter,Long>{

}

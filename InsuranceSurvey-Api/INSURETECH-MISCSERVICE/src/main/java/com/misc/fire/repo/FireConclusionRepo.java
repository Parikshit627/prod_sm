package com.misc.fire.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.fire.entity.FireConclusion;

@Repository
public interface FireConclusionRepo extends JpaRepository<FireConclusion, Long> {

    Optional<FireConclusion> findByIntimationGenId(Long intimationGenId);
}


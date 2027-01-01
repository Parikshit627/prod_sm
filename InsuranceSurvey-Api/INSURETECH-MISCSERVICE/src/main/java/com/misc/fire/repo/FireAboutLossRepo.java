package com.misc.fire.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.fire.entity.FireAboutLoss;

@Repository
public interface FireAboutLossRepo extends JpaRepository<FireAboutLoss, Long> {

    Optional<FireAboutLoss> findByIntimationGenId(Long intimationGenId);
}

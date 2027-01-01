package com.misc.fire.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.fire.entity.FireAboutClaim;

@Repository
public interface FireAboutClaimRepo extends JpaRepository<FireAboutClaim, Long> {

    Optional<FireAboutClaim> findByIntimationGenId(Long intimationGenId);
}

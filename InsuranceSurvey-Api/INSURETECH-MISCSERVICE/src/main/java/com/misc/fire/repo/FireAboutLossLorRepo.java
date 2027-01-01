package com.misc.fire.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.misc.fire.entity.FireAboutLossLor;

@Repository
public interface FireAboutLossLorRepo extends JpaRepository<FireAboutLossLor, Long> {

    List<FireAboutLossLor> findByIntimationGenId(Long intimationGenId);

    @Transactional
    void deleteByIntimationGenId(Long intimationGenId);
}

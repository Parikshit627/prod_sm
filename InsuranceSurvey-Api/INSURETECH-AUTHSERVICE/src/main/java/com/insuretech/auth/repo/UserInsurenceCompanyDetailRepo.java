package com.insuretech.auth.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.UserInsurenceCompanyDetail;

@Repository
public interface UserInsurenceCompanyDetailRepo
        extends JpaRepository<UserInsurenceCompanyDetail, Long> {

    Optional<UserInsurenceCompanyDetail> findByCompanyGenIdAndCompanyAbb(
            String companyGenId,
            String companyAbb
    );
}
package com.insuretech.auth.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.UserPricingMaster;

@Repository
public interface UserPricingMasterRepo extends JpaRepository<UserPricingMaster, Long>  {

}

package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.OrientalPolicyDetails;

@Repository
public interface OrientalPolicyDetailsRepo extends JpaRepository<OrientalPolicyDetails,Long>{

	OrientalPolicyDetails findByNumber(String policyNumber);
}

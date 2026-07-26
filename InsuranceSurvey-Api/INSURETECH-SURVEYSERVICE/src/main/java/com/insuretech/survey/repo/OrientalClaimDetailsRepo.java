package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.OrientalClaimDetails;

@Repository
public interface OrientalClaimDetailsRepo extends JpaRepository<OrientalClaimDetails,Long>{

	OrientalClaimDetails findByClaimNumber(String claimNumber);
}

package com.insuretech.survey.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.OrientalCoverDetails;

@Repository
public interface OrientalCoverDetailsRepo extends JpaRepository<OrientalCoverDetails,Long>{

	List<OrientalCoverDetails> findByOrientalPolicyDetailsGenIdOrderByOrientalCoverDetailsGenIdAsc(Long orientalPolicyDetailsGenId);
}

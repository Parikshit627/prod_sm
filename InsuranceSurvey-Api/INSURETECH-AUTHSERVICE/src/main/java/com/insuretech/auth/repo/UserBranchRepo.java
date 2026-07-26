package com.insuretech.auth.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.UserBranch;

@Repository
public interface UserBranchRepo extends JpaRepository<UserBranch, Long>{
   
	
}

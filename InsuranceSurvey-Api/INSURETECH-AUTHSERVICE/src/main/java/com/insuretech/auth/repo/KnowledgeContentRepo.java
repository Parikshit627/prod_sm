package com.insuretech.auth.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.KnowledgeContent;

@Repository
public interface KnowledgeContentRepo  extends JpaRepository<KnowledgeContent, Long>{
  
	List<KnowledgeContent> findAllByIsActiveTrue();
}

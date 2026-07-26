package com.insuretech.auth.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.KnowledgeContentPages;

@Repository
public interface KnowledgeContentPagesRepo extends JpaRepository<KnowledgeContentPages, Long> {

	List<KnowledgeContentPages> findAllByIsActiveTrue();

	@Query("""
			    SELECT a.contentHtml
			    FROM KnowledgeContentPages a
			    WHERE a.knowledgeContentPagesGenId = :knowledgeContentPagesGenId 
			""")
	String findContentHtmlByKnowledgeContentPagesGenId(Long knowledgeContentPagesGenId);

}

package com.file.repo;

import java.sql.Timestamp;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.file.entity.AsyncFileDetails;

@Repository
public interface AsyncFileDetailsRepo extends JpaRepository<AsyncFileDetails, Long> {

	@Query("""
		    SELECT a
		    FROM AsyncFileDetails a
		    WHERE a.status IN ('FAILED', 'PENDING')
		      AND a.retryCount < :maxRetries
		      AND (
		          a.lastAttemptTime IS NULL
		          OR a.lastAttemptTime <= :cutoffTime
		      )
		""")
		List<AsyncFileDetails> findRetryableJobsWithBackoff(
		        @Param("maxRetries") int maxRetries,
		        @Param("cutoffTime") Timestamp cutoffTime
		);


}

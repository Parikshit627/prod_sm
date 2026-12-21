package com.insuretech.survey.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.CattleLiveSessionEvent;

@Repository
public interface CattleLiveSessionEventRepo extends JpaRepository<CattleLiveSessionEvent, Long> {

	List<CattleLiveSessionEvent> findByLiveSessionIdOrderByEventIdAsc(Long liveSessionId);

	List<CattleLiveSessionEvent> findTop100ByLiveSessionIdOrderByEventIdDesc(Long liveSessionId);
}

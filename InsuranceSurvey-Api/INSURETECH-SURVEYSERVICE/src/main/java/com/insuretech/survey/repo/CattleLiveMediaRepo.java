package com.insuretech.survey.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.CattleLiveMedia;

@Repository
public interface CattleLiveMediaRepo extends JpaRepository<CattleLiveMedia, Long> {

	List<CattleLiveMedia> findByLiveSessionIdOrderByMediaIdAsc(Long liveSessionId);

	List<CattleLiveMedia> findByLiveSessionIdAndMediaTypeOrderByMediaIdAsc(Long liveSessionId, String mediaType);

	long countByLiveSessionIdAndMediaType(Long liveSessionId, String mediaType);
}

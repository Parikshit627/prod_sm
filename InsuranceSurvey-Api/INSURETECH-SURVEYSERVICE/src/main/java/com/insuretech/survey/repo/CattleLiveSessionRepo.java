package com.insuretech.survey.repo;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.CattleLiveSession;

@Repository
public interface CattleLiveSessionRepo extends JpaRepository<CattleLiveSession, Long> {

	Optional<CattleLiveSession> findByInviteTokenHash(String inviteTokenHash);

	Optional<CattleLiveSession> findBySessionUuid(UUID sessionUuid);

	List<CattleLiveSession> findByCattleIntimationGenIdAndCompanyGenIdOrderByLiveSessionIdDesc(
			Long cattleIntimationGenId, String companyGenId);

	List<CattleLiveSession> findByCattleIntimationGenIdAndCompanyGenIdAndStatusIn(
			Long cattleIntimationGenId, String companyGenId, List<String> statuses);

	List<CattleLiveSession> findByStatusInAndExpiresAtBefore(List<String> statuses, Timestamp expiresAt);

	List<CattleLiveSession> findByStatus(String status);
}

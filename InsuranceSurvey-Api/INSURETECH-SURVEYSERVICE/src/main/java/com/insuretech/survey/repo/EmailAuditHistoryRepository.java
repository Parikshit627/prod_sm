package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.EmailAuditHistory;

@Repository
public interface EmailAuditHistoryRepository
        extends JpaRepository<EmailAuditHistory, Long> {
}
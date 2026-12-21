
package com.insuretech.survey.entity;

import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "email_audit_history", schema = "insuredb")
public class EmailAuditHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "email_audit_gen_id")
    private Long emailAuditGenId;

    @Column(name = "template_id", length = 100)
    private String templateId;

    @Column(name = "template_name", length = 255)
    private String templateName;

    @Column(name = "to_email", columnDefinition = "TEXT")
    private String toEmail;

    @Column(name = "cc_email", columnDefinition = "TEXT")
    private String ccEmail;

    @Column(name = "subject", length = 1000)
    private String subject;

    @Column(name = "email_body", columnDefinition = "LONGTEXT")
    private String emailBody;

    @Column(name = "user_name", length = 255)
    private String userName;

    @Column(name = "company_gen_id", length = 255)
    private String companyGenId;

    @Column(name = "email_status", length = 50)
    private String emailStatus;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    @Column(name = "sent_date_time")
    private Timestamp sentDateTime;

    @Column(name = "created_dtm", updatable = false)
    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;
}

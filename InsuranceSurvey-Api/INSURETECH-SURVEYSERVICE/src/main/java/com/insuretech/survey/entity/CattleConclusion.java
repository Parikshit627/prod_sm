package com.insuretech.survey.entity;

import java.sql.Timestamp;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "cattle_conclusion",schema = "cattledb")
@NamedQuery(name = "CattleConclusion.findAll", query = "SELECT a FROM CattleConclusion a")
public class CattleConclusion {

	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long cattleConclusionGenId;

	@Column(name = "cattle_intimation_gen_id")
	private Long cattleIntimationGenId;


    // ===== Conclusion Content =====

    @Column(name = "observations_and_notes", columnDefinition = "TEXT")
    private String observationsAndNotes;

    @Column(name = "proximate_cause_of_loss", columnDefinition = "TEXT")
    private String proximateCauseOfLoss;

    @Column(name = "concluding_remarks", columnDefinition = "TEXT")
    private String concludingRemarks;

    // ===== Disclaimers =====

    @Column(name = "bold_disclaimer", columnDefinition = "TEXT")
    private String boldDisclaimer;

    @Column(name = "disclosure_text", columnDefinition = "TEXT")
    private String disclosureText;

    @Column(name = "thank_you_text", columnDefinition = "TEXT")
    private String thankYouText;

    // ===== Signature Details =====

    @Column(name = "signature_name", length = 50)
    private String signatureName;

    @Column(name = "signature_sla", length = 50)
    private String signatureSla;

    @Column(name = "signature_company", length = 50)
    private String signatureCompany;

    @Column(name = "enclosures", columnDefinition = "TEXT")
    private String enclosures;

    // ===== Bank & Legal Details =====

    @Column(name = "legal_name", length = 50)
    private String legalName;

    @Column(name = "bank_name",length = 50)
    private String bankName;

    @Column(name = "aadhaar",length = 50)
    private String aadhaar;

    @Column(name = "account_number",length = 50)
    private String accountNumber;

    @Column(name = "pan", length = 50)
    private String pan;

    @Column(name = "ifsc", length = 50)
    private String ifsc;
    
    @Column(name = "created_dtm")
    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;
}

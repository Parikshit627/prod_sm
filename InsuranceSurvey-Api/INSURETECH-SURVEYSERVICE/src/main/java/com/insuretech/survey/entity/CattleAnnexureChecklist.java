package com.insuretech.survey.entity;

import java.sql.Timestamp;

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
@Table(name = "cattle_annexure_checklist", schema = "cattledb")
@NamedQuery(name = "CattleAnnexureChecklist.findAll", query = "SELECT a FROM CattleAnnexureChecklist a")
public class CattleAnnexureChecklist {
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long cattleAnnexureChecklistGenId;
	
	@Column(name = "cattle_intimation_gen_id")
	private Long cattleIntimationGenId;
	
	@Column(name = "insured_name")
    private String insuredName;

    @Column(name = "address", length = 500)
    private String address;

    @Column(name = "contact_no", length = 15)
    private String contactNo;

    @Column(name = "date_time_of_loss")
    private String dateTimeOfLoss;

    @Column(name = "investigator")
    private String investigator;

    @Column(name = "office_content")
    private String officeContent;
    
    // ---------- Checklist Items ----------

    @Column(name = "claim_intimation")
    private Boolean claimIntimation = false;

    @Column(name = "policy")
    private Boolean policy = false;

    @Column(name = "health_certificate")
    private Boolean healthCertificate = false;

    @Column(name = "insured_statement")
    private Boolean insuredStatement = false;

    @Column(name = "kyc")
    private Boolean kyc = false;

    @Column(name = "neft")
    private Boolean neft = false;

    @Column(name = "bank_letter")
    private Boolean bankLetter = false;

    @Column(name = "claim_form")
    private Boolean claimForm = false;

    @Column(name = "treatment_history")
    private Boolean treatmentHistory = false;

    @Column(name = "post_mortem_report")
    private Boolean postMortemReport = false;

    @Column(name = "valuation_report")
    private Boolean valuationReport = false;

    @Column(name = "panchnama")
    private Boolean panchnama = false;

    @Column(name = "fir")
    private Boolean fir = false;

    @Column(name = "discharge_voucher")
    private Boolean dischargeVoucher = false;

    @Column(name = "sc_certificate")
    private Boolean scCertificate = false;

    @Column(name = "tag_no")
    private Boolean tagNo = false;

    @Column(name = "photo_video_carcass")
    private Boolean photoVideoCarcass = false;

    @Column(name = "relevant_evidence_documents")
    private Boolean relevantEvidenceDocuments = false;
    
    private String companyGenId;
    
	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());
	private Timestamp updatedDtm;

	private String createdBy;
	private String updatedBy;

}

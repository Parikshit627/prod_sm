package com.misc.entity;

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
@Table(name="cattle_about_claim" , schema="cattledb")
@NamedQuery(name = "AboutClaim.findAll", query = "SELECT a FROM AboutClaim a")
public class AboutClaim {
	
	
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long aboutClaimGenId;
	@Column(name = "cattle_intimation_gen_id")
	private Long cattleIntimationGenId;; 
	@Column(name = "report_title")
	private String reportTitle;
	@Column(name = "report_number")
	private String reportNumber;
	@Column(name = "report_date")
	private String reportDate;
	@Column(name = "policy_no")
	private String policyNo;
	@Column(name = "claim_no")
	private String claimNo;
	@Column(name = "period")
	private String period; 
	@Column(name = "sum_insured")
	private String sumInsured; 
	@Column(name = "endorsement")
	private String endorsement; 
	@Column(name = "relevant_sum_insured")
	private String relevantSumInsured; 
	@Column(name = "deputing_office")
	private String deputingOffice; 
	@Column(name = "deputing_office_address")
	private String deputingOfficeAddress; 
	@Column(name = "underwriting_office")
	private String underwritingOffice;
	@Column(name = "policy_holder")
	private String policyHolder; 
	@Column(name = "policy_holder_address")
	private String policyHolderAddress; 
	@Column(name = "policy_type")
	private String policyType; 
	@Column(name = "finance")
	private String finance; 
	@Column(name = "subject_matter")
	private String subjectMatter; 
	@Column(name = "claimant")
	private String claimant; 
	@Column(columnDefinition = "TEXT",name="additional_box1")
	private String additionalBox1; 
	@Column(name = "actual_time_loss")
	private String actualTimeLoss;
	@Column(name = "place_loss")
	private String placeLoss; 
	@Column(name = "person_loss")
	private String personLoss; 
	@Column(name = "intimation_received")
	private String intimationReceived; 
	@Column(name = "survey_conducted")
	private String surveyConducted; 
	@Column(name = "representative_survey")
	private String representativeSurvey; 
	@Column(name = "location_loss")
	private String locationLoss; 
	@Column(name = "nature_loss")
	private String natureLoss; 
	@Column(columnDefinition = "TEXT",name="notes_box1")
	private String notesBox1;
	@Column(name = "company_gen_id")
	private String companyGenId; 	
	@Column(name = "loss_revealed_date", length = 50)
	private String lossRevealedDate; 
	@Column(name = "created_dtm", updatable = false)
	private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());
	@Column(name = "updated_dtm")
	private Timestamp updatedDtm;
	
	 @Column(name = "proposal_asset_sr_no", length = 100)
	 private String proposalAssetSrNo;

	 @Column(name = "deputation", length = 255)
	 private String deputation;
	 @Column(name = "location_survey", length = 255)
	 private String locationSurvey;

}

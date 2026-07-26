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
@Table(name = "cattle_annexure_cover_page", schema = "cattledb")
public class AnnexureCoverPage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long annexureGenId;
    @Column(name = "cattle_intimation_id")
    private Long cattleIntimationGenId;
    @Column(name = "report_id")
    private String reportId;

    // Header
    @Column(name = "consideration_text")
    private String considerationText;
    @Column(name = "header_company_ name")
    private String headerCompanyName;
    @Column(name = "header_company_address")
    private String headerCompanyAddress;
    @Column(name = "broker_name")
    private String brokerName;

    // Claim
    @Column(name = "claim_number")
    private String claimNumber;
    @Column(name = "policy_number")
    private String policyNumber;
    @Column(name = "period_from")
    private String periodFrom;
    @Column(name = "period_to")
    private String periodTo;
    @Column(name = "date_Of_loss")
    private String dateOfLoss; 
    @Column(name = "time_Of_loss")
    private String timeOfLoss;
    @Column(name = "asset_detail")
    private String assetDetail;

    // Insured & Personal
    @Column(name = "insured_name")
    private String insuredName;
    @Column(name = "insured_address")
    private String insuredAddress;
    @Column(name = "insured_email")
    private String insuredEmail;
    @Column(name = "insured_contact")
    private String insuredContact;
    @Column(name = "legal_name")
    private String legalName; 
    @Column(name = "aadhar")
    private String aadhar;
    @Column(name = "pan")
    private String pan;

    // Bank
    @Column(name = "bank_name")
    private String bankName;
    @Column(name = "account_number")
    private String accountNumber; 
    @Column(name = "ifsc")
    private String ifsc;

    // Report & Copyright
    @Column(name = "report_title")
    private String reportTitle;
    @Column(name = "report_year")
    private String reportYear; 
    @Column(name = "copy_right_year")
    private String copyrightYear;
    @Column(name = "copy_right_owner")
    private String copyrightOwner;
   
    // Task Company Info
    @Column(name = "task_company_name")
    private String taskCompanyName;
    @Column(name = "task_type")
    private String taskType; 
    @Column(name = "irda_registration")
    private String irdaRegistration; 
    @Column(name = "irda_valid_till")
    private String irdaValidTill; 
    @Column(name = "office_address")
    private String officeAddress;
    @Column(name = "mobile_no1")
    private String mobileNo1; 
    @Column(name = "mobile_no2")
    private String mobileNo2; 

    // Theme
    @Column(name = "current_theme")
    private String currentTheme;
    @Column(name = "selected_pattern")
    private String selectedPattern;
    @Column(name = "print_friendly_mode")
    private boolean printFriendlyMode;
    
    @Column(name = "form_version")
    private String formVersion;
    @Column(name = "company_gen_id")
    private String companyGenId;
    @Column(name = "created_dtm")
    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());
    @Column(name = "created_by")
    private String createdBy;
    
}
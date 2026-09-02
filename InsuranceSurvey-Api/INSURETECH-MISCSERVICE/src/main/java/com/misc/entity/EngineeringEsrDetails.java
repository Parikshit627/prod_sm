package com.misc.entity;


import jakarta.persistence.*;
import lombok.Data;
import java.sql.Timestamp;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Entity
@Table(name = "engineering_esr_details", schema = "cattledb")
public class EngineeringEsrDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long cattleIntimationGenId;
    private String referenceNo;
    private String companyGenId;
    private Integer currentStatus;

    // Header Fields
    private String esrNo;
    private String insurer;
    private String insured;
    private String manufacturer;
    private String asset;
    private String model;
    private BigDecimal sumInsured;
    private BigDecimal purchasePrice;
    private String policyNo;
    private String validity;
    private String plateNo;
    private String otherId;

    // Engineering Classification Flags
    private Boolean mb;
    private Boolean cpm;
    private Boolean eei;
    private Boolean car;
    private Boolean otherPolicyType;

    // Damaged Can Be Flags
    private Boolean repaired;
    private Boolean totalLoss;
    private Boolean reConditioned;
    private Boolean cannibalised;
    private Boolean underWarranty;
    private Boolean amc;

    // Center Peril & Damage Sections
    private String peril;
    private String natureOfDamage;
    private String recoveryRight;

    // Right Column Dropdowns & Investigation Fields
    private String piConducted;
    private String criticalMachine;
    private LocalDate installedOn;
    private LocalDate dateOfLoss;
    private String anySpot;
    private String inOperation;
    private String witness;
    private LocalDate intimatedOn;
    private String anyDelay;
    private String reinstatement;

    // Damage & Invoice Summaries
    @Column(length = 1000)
    private String damageComment;

    private String invoiceNo;
    private LocalDate invoiceDate;
    private BigDecimal invoiceValue;
    private Boolean multipleInvoice;

    // Document Checklist Flags
    private Boolean invoiceDoc;
    private Boolean farDoc;
    private Boolean enggReportDoc;
    private Boolean amcServiceDoc;
    private Boolean logDoc;
    private Boolean firDoc;
    private Boolean oemReportDoc;
    private Boolean repairEstDoc;
    private Boolean testReportDoc;

    // Bottom Inspection Charges & Locations
    private String estRepairCost;
    private String temporaryRepair;
    private String otherCharges;
    private LocalDate dateOfInspection;
    private String placeOfInspection;
    
    @Column(length = 1500)
    private String overallRemarks;

    // Comments
    @Column(length = 1500)
    private String surveyorComment;

    // Inspection & Representative Profiles
    private String surveyInspectionBy;
    private String phone1;
    private String representative;
    private String phone2;

    // Signatures & Photos
    @Column(columnDefinition = "TEXT")
    private String surveyorSignature;

    @Column(columnDefinition = "TEXT")
    private String representativeSignature;

    @Column(columnDefinition = "TEXT")
    private String representativePhoto;

    // Audit Fields
    private String createdBy;
    private Timestamp createdDtm;
    private String updatedBy;
    private Timestamp updatedDtm;
    private String source;
    private String formVersion;
}
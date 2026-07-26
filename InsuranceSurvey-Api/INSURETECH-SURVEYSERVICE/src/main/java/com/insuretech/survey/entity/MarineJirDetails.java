package com.insuretech.survey.entity;


import jakarta.persistence.*;
import lombok.Data;
import java.sql.Timestamp;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Entity
@Table(name = "marine_jir_details", schema = "cattledb")
public class MarineJirDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long cattleIntimationGenId;
    private String referenceNo;
    private String companyGenId;
    private Integer currentStatus;

    // Transport Mode Flags
    private Boolean road;
    private Boolean sea;
    private Boolean air;
    private Boolean rail;
    private Boolean multimodal;

    // Consignment Details
    private String jirNo;
    private String consignor;
    private String consignee;
    private String logistics;
    private String voyageFrom;
    private String voyageTo;

    // BOL / GR
    private String bolCnGrNo;
    private LocalDate bolDate;

    // E-Way Bill
    private String ewayBillNo;
    private LocalDate ewayBillValidFrom;
    private LocalDate ewayBillValidTo;

    // Carrier & Trans-shipment
    private String carrierNo;
    private String  isTransShipment;
    private String transShipCarrierNo;

    // Damage Can Be Assessment Flags
    private Boolean repaired;
    private Boolean reProcessed;
    private Boolean reConditioned;
    private Boolean cannibalised;
    private Boolean containerized;
    private Boolean fcl;

    // Investigation
    private String pdiConducted;         // Yes/No
    private String pdiConductedRemark;   // "Jerk & Jolts"
    private String actualLegOfLoss;      // "Main/ Leg"
    private String recoveryRight;        // "Endorsed on GR"

    // Delivery & Logistics Status
    private String odcCargo;
    private LocalDate dispatchedDate;
    private LocalDate dateOfLoss;
    private String anySpot;              // Yes/No
    private String delivered;
    private LocalDate arrivedAtPlace;
    private LocalDate intimatedOn;
    private String anyDelay;              // Yes/No
    private String segregationDone;

    // Packing
    @Column(length = 1000)
    private String packingComment;

    // Invoice Summary
    private String invoiceNo;
    private LocalDate invoiceDate;
    private BigDecimal invoiceValue;
    private Boolean multipleInvoice;

    // Loss Summary Calculation & Aggregations
    private Integer totalQtyDispatch;
    private Integer totalQtyReceived;
    private Integer totalQtyShort;
    private Integer totalQtyDamaged;
    private String overallLossPercentage;
    @Column(length = 1000)
    private String overallLossRemarks;

    // Surveyor Comment
    @Column(length = 1500)
    private String surveyorComment;

    // Document Checklist Flags
    private Boolean invoiceAvailable;
    private Boolean packingListAvailable;
    private Boolean lrCnGrAvailable;
    private Boolean vehicleDocumentAvailable;
    private Boolean drivingLicenseAvailable;
    private Boolean firAvailable;
    private Boolean billOfLadingAvailable;
    private Boolean landingRemarkAvailable;
    private Boolean testReportAvailable;

    // Clause Charges
    private String forwardChargesICC12;
    private String minimizingLossICC15;
    private String minimizingLossITC9;

    // Final JIR Details
    private Boolean jirApproved;
    private LocalDate jirDate;
    private String jirPlace;

    // Surveyor Profiles
    private String surveyorName;
    private String surveyorPhone;

    // Representative Profiles
    private String representativeName;
    private String representativePhone;

    // Storage Paths / Document ID tokens for Signatures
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
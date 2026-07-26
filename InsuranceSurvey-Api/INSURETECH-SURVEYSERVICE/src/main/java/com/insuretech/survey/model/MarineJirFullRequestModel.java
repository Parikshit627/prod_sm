package com.insuretech.survey.model;


import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class MarineJirFullRequestModel {

    @JsonProperty("metadata")
    private MarineMetaDataModel metaData;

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

    // Carrier
    private String carrierNo;
    private String  isTransShipment;
    private String transShipCarrierNo;

    // Damage Can Be Assessment
    private Boolean repaired;
    private Boolean reProcessed;
    private Boolean reConditioned;
    private Boolean cannibalised;
    private Boolean containerized;
    private Boolean fcl;

    // Investigation
    private String pdiConducted;
    private String pdiConductedRemark;
    private String actualLegOfLoss;
    private String recoveryRight;

    // Delivery Status
    private String odcCargo;
    private LocalDate dispatchedDate;
    private LocalDate dateOfLoss;
    private String anySpot;
    private String delivered;
    private LocalDate arrivedAtPlace;
    private LocalDate intimatedOn;
    private String anyDelay;
    private String segregationDone;

    // Packing & Summaries
    private String packingComment;
    private String invoiceNo;
    private LocalDate invoiceDate;
    private BigDecimal invoiceValue;
    private Boolean multipleInvoice;

    // Loss Calculations
    private Integer totalQtyDispatch;
    private Integer totalQtyReceived;
    private Integer totalQtyShort;
    private Integer totalQtyDamaged;
    private String overallLossPercentage;
    private String overallLossRemarks;

    // Comments & Checklist Flags
    private String surveyorComment;
    private Boolean invoiceAvailable;
    private Boolean packingListAvailable;
    private Boolean lrCnGrAvailable;
    private Boolean vehicleDocumentAvailable;
    private Boolean drivingLicenseAvailable;
    private Boolean firAvailable;
    private Boolean billOfLadingAvailable;
    private Boolean landingRemarkAvailable;
    private Boolean testReportAvailable;

    // Charges & Finalization Parameters
    private String forwardChargesICC12;
    private String minimizingLossICC15;
    private String minimizingLossITC9;
    private Boolean jirApproved;
    private LocalDate jirDate;
    private String jirPlace;

    // Actors & Signatures
    private String surveyorName;
    private String surveyorPhone;
    private String representativeName;
    private String representativePhone;
    private String surveyorSignature;
    private String representativeSignature;
    private String representativePhoto;
    

    // Dynamic Matrix Rows
    private List<MarineJirInvoiceItemModel> invoices;
}
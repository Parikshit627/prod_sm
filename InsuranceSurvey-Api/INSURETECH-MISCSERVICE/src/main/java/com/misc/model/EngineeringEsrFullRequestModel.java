package com.misc.model;


import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class EngineeringEsrFullRequestModel {

    @JsonProperty("metadata")
    private MarineMetaDataModel metaData;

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

    private Boolean mb;
    private Boolean cpm;
    private Boolean eei;
    private Boolean car;
    private Boolean otherPolicyType;

    private Boolean repaired;
    private Boolean totalLoss;
    private Boolean reConditioned;
    private Boolean cannibalised;
    private Boolean underWarranty;
    private Boolean amc;

    private String peril;
    private String natureOfDamage;
    private String recoveryRight;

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

    private String damageComment;
    private String invoiceNo;
    private LocalDate invoiceDate;
    private BigDecimal invoiceValue;
    private Boolean multipleInvoice;

    private Boolean invoiceDoc;
    private Boolean farDoc;
    private Boolean enggReportDoc;
    private Boolean amcServiceDoc;
    private Boolean logDoc;
    private Boolean firDoc;
    private Boolean oemReportDoc;
    private Boolean repairEstDoc;
    private Boolean testReportDoc;

    private String estRepairCost;
    private String temporaryRepair;
    private String otherCharges;
    private LocalDate dateOfInspection;
    private String placeOfInspection;

    private String surveyorComment;
    private String surveyInspectionBy;
    private String phone1;
    private String representative;
    private String phone2;

    private String surveyorSignature;
    private String representativeSignature;
    private String representativePhoto;
 
    private String overallRemarks;
    private List<EngineeringEsrItemModel> items;
}
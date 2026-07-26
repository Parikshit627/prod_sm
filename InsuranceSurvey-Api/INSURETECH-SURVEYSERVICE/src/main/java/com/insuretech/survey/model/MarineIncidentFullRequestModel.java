package com.insuretech.survey.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;
//kishore
@Data
public class MarineIncidentFullRequestModel {

    @JsonProperty("metadata")
    private MarineMetaDataModel metaData;

    // Consignment Details 
    private String consignor;
    private String consignorAddress;
    private String consignee;
    private String consigneeAddress;
    private String origin;
    private String destination;

    // Dynamic Lists 
    private List<MarineInvoiceItemModel> invoices;
    private List<MarineEWayBillItemModel> ewayBills;
    private List<MarineGrLrItemModel> grLrItems;

    // Transport & Goods
    private String transportMode; // Road, Multimodal, Sea, Rail, Air, Post
    private String transportedBy;
    private String transporterAddressContact;
    private String typeOfGoods;
    private String dispatchDate;
    private String multimodalRoute;

    // Sub-shipments matching reactive blocks
    private String bolNo;
    private String seaShipmentDate;
    private String vesselNo;
    private String seaRoute;
    private String seaOtherDetails;
    
    private String awbNo;
    private String airDate;
    private String flightNo;
    private String airRoute;
    private String airOtherDetails;
    
    private String bookingReference;
    private String railwayReceiptNo;
    private String railDate;
    private String wagonNo;
    private String railRoute;
    private String railOtherDetails;
    
    private String courierName;
    private String trackingNumber;
    private String courierBookingDate;
    private String courierOtherDetails;

    // Loss & Survey Details 
    private String dateOfLoss;
    private String spotConducted;
    private String spotConductedBy;
    private String reachedInTown;
    private String arrivalAtDestination;
    private String deliveryExamination;
    private String placeOfLoss;
    private String totalItemsQuantity;
    private String entireCargoReached;
    private String missingCargo;
    private String perilOfLoss;
    private String natureOfLoss;
    private String placeOfFinalSurvey;
    private String firAny;
    private String witnesses;
    private String causeOfLossDetailed;
    private String claimantRepresentative;
    private String claimantContact;

    // Carrier Details
    private String transhipmentMode; 
    private String vehicleDetail;
    private String vehicleNumber;
    private String registeredOn;
    private String permitDetails;
    private String fitnessDetails;
    private String gvwKg;
    private String unladenWeightKg;
    private String payloadCapacity;
    private String carrierOtherDetails;

    private String secondaryVehicleDetail;
    private String secondaryVehicleNumber;
    private String secondaryRegisteredOn;
    private String secondaryPermitDetails;
    private String secondaryFitnessDetails;
    private String secondaryGvwKg;
    private String secondaryUnladenWeightKg;
    private String secondaryPayloadCapacity;
    private String secondaryCarrierOtherDetails;

    // Coverage & Roadworthiness
    private String commentOnTransitClause;
    private String carrierRoadworthiness;
    private String cargoRoadworthiness;
    private String exclusionBreachOfWarranty;
    private String finalNote;
}
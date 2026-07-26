package com.insuretech.survey.entity;

//kishore
import jakarta.persistence.*;
import lombok.Data;
import java.sql.Timestamp;

@Data
@Entity
@Table(name = "marine_incident_details", schema = "cattledb")
public class MarineIncidentDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long marineIncidentGenId;

    private Long cattleIntimationGenId;
    private String referenceNo;
    private String companyGenId;
    private Integer currentStatus;

    // Consignment Details
    private String consignor;
    private String consignorAddress;
    private String consignee;
    private String consigneeAddress;
    private String origin;
    private String destination;

    // Transport & Goods Base
    private String transportMode;
    private String transportedBy;
    private String transporterAddressContact;
    @Column(length = 500)
    private String typeOfGoods;
    private String dispatchDate;
    private String multimodalRoute;

    // Mode-specific columns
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
    @Column(length = 1500)
    private String causeOfLossDetailed;
    private String claimantRepresentative;
    private String claimantContact;

    // Carriers Mapping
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

    // Coverage Sections
    @Column(length = 1000)
    private String commentOnTransitClause;
    private String carrierRoadworthiness;
    private String cargoRoadworthiness;
    private String exclusionBreachOfWarranty;
    @Column(length = 1000)
    private String finalNote;

    // Audit entries
    private String createdBy;
    private Timestamp createdDtm;
    private String updatedBy;
    private Timestamp updatedDtm;
    private String source;
    private String formVersion;
}
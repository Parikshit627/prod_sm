package com.misc.entity;

import java.sql.Timestamp;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "inspection_valuation", schema = "cattledb")
@NamedQuery(name = "InspectionValuation.findAll", query = "SELECT a FROM InspectionValuation a")
public class InspectionValuation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "evaluation_gen_id")
    private Long evaluationGenId;

    @Column(name = "inspection_gen_id")
    private Long inspectionGenId;

    @Column(name = "company_gen_id")
    private String companyGenId;

   
    /* ================= Report Header ================= */

    @Column(name = "reference_no")
    private String referenceNo;

    @Column(name = "report_date")
    private String reportDate;

    @Column(name = "report_title")
    private String reportTitle;

    /* ================= Bank Details ================= */

    @Column(name = "to_name")
    private String toName;

    @Column(name = "to_address")
    private String toAddress;

    @Column(columnDefinition = "TEXT", name = "subject_line")
    private String subject;

    @Column(name = "inspected_at")
    private String inspectedAt;

    @Column(name = "date_of_inspection")
    private String dateOfInspection;

    @Column(columnDefinition = "TEXT", name = "as_per_comment")
    private String asPerComment;

    /* ================= Vehicle Details ================= */

    @Column(name = "registration_number")
    private String registrationNumber;

    @Column(name = "date_of_registration")
    private String dateOfRegistration;

    @Column(name = "owner_name")
    private String ownerName;

    @Column(columnDefinition = "TEXT", name = "owner_address")
    private String ownerAddress;

    @Column(name = "make_variant")
    private String makeVariant;

    @Column(name = "hpa")
    private String hpa;
    @Column(columnDefinition = "TEXT", name = "verification_remark")
    private String verificationRemark;
   
    @Column(name = "status")
    private String status;

    @Column(name = "fitness_valid_upto")
    private String fitnessValidUpto;

    @Column(name = "endorsement")
    private String endorsement;
    
    @Column(columnDefinition = "TEXT", name = "verification_comment")
    private String verificationComment;

    /* ================= General Details ================= */

    @Column(name = "model")
    private String model;

    @Column(name = "gd_color")
    private String gdColor;

    @Column(name = "gd_variant")
    private String gdVariant;

    @Column(name = "gd_vehicle_use")
    private String gdVehicleUse;

    @Column(name = "gd_chassis_number")
    private String gdChassisNumber;

    @Column(name = "gd_seating_capacity")
    private String gdSeatingCapacity;

    @Column(name = "gd_engine_number")
    private String gdMotorNumber;

    @Column(name = "gd_unladen_weight")
    private String gdUnladenWeight;

    @Column(name = "gd_engine_capacity")
    private String gdEngineCapacity;

    @Column(name = "gd_laden_weight")
    private String gdLadenWeight;

    @Column(name = "gd_fuel_type")
    private String gdFuelType;

    @Column(name = "gd_odometer")
    private String gdOdometer;

    @Column(columnDefinition = "TEXT", name = "gd_remarks")
    private String gdRemarks;

    /* ================= Insurance ================= */

    @Column(name = "insurance_company")
    private String insuranceCompany;

    @Column(name = "idv")
    private String idv;

    @Column(name = "policy_number")
    private String policyNumber;

    @Column(name = "ncb")
    private String ncb;

    @Column(name = "policy_type")
    private String policyType;

    @Column(name = "claim_made")
    private String claimMade;

    @Column(name = "policy_start_date")
    private String policyStartDate;

    @Column(name = "premium")
    private String premium;

    @Column(name = "policy_end_date")
    private String policyEndDate;

    @Column(name = "add_on_cover")
    private String addOnCover;

    @Column(columnDefinition = "TEXT", name = "insurance_remarks")
    private String insuranceRemarks;

    /* ================= Accident Inspection ================= */

    @Column(columnDefinition = "TEXT", name = "body_shell")
    private String bodyShell;

    @Column(columnDefinition = "TEXT", name = "cabin_body")
    private String cabinBody;

    @Column(columnDefinition = "TEXT", name = "mechanical_condition")
    private String mechanicalCondition;

    @Column(columnDefinition = "TEXT", name = "electrical_condition")
    private String electricalCondition;

    @Column(columnDefinition = "TEXT", name = "miscellaneous")
    private String miscellaneous;

    @Column(columnDefinition = "TEXT", name = "accident_remarks")
    private String accidentRemarks;

    /* ================= Notes ================= */

    @Column(columnDefinition = "TEXT", name = "notes")
    private String note;

    /* ================= Valuation ================= */

    @Column(columnDefinition = "TEXT", name = "accident_comment")
    private String accidentComment;

    @Column(columnDefinition = "TEXT", name = "idv_comment")
    private String idvComment;

    @Column(columnDefinition = "TEXT", name = "recommendation")
    private String recommendation;

    @Column(name = "valuation_amount_figure")
    private String valuationAmountFigure;

    @Column(columnDefinition = "TEXT", name = "valuation_amount_words")
    private String valuationAmountWords;

    /* ================= Closing ================= */

    @Column(name = "surveyor_name")
    private String surveyorName;

    @Column(name = "firm_name")
    private String firmName;

    @Column(name = "firm_type")
    private String firmType;

    @Column(columnDefinition = "TEXT", name = "enclosures")
    private String enclosures;

    /* ================= Audit ================= */

    @Column(name = "created_dtm")
    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;
}
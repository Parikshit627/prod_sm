package com.insuretech.survey.entity;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Data;

@Entity
@Data
@Table(name = "invoice", schema = "insuredb")

public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userId;
    private String companyGenId;
    private String invoiceNo;
    private String date=LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
    private String referenceNumber;
    private String billToOption;
    private String shippedToOption;
    private String subjectMatter;

    private Double estimate;
    private Double assessment;

    private Double subtotal;
    private Double sgst;
    private Double cgst;
    private Double igst;
    private Double totalValue;
    private Double roundoff;

    private String totalValueWords;
    
    private String invoiceType;
    
    private Long insurenceGenId;

//    @Lob
    private String paymentInfo;

    @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Consigner consigner;

    @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Receiver receiver;

    @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Consignee consignee;

    @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private InsuranceInfo insuranceInfo;
    
    @Transient
    private List<Item> items;

    @Column(columnDefinition = "TEXT",name = "remark")
    private String remark;
    ///////////////////////////////////aayush/////////////////
    private String idvAmount;
    private String vehicleType;
    private String assessedAmount;
    private String estimatedAmount;
    private String professionalFeeType;
//    @OneToMany(mappedBy = "invoice", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
//    private List<Item> items;

    // Getters and Setters
    
    private Double received;      // Amount received from client
    private String dated;         // Payment received date (String — matches your date style)
    private Double expenses;      // Expenses for this invoice
    private Double loss;    
    private String branch;
    private Double tds;
    private String paymentReference;
    
    @Column(name = "created_by")
    private String createdBy;

    @Column(name = "created_dtm")
    private Timestamp createdDtm;

    @Column(name = "updated_by")
    private String updatedBy;

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;
    
    @Column(name = "user_company_code")
    private String userCompanyCode;
}

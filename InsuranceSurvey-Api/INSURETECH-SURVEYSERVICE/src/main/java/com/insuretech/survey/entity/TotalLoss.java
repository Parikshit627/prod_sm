package com.insuretech.survey.entity;

import java.math.BigDecimal;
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
@Table(name = "total_loss",  schema = "insuredb") 
public class TotalLoss {
	
	 	@Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	    @Column(name = "total_loss_gen_id")
	    private Long totalLossGenId;

	 	@Column(name = "reference_no")
		private String referenceNo;
	 	
	 	private BigDecimal idv;
	 	private Boolean rti;
	 	private BigDecimal rtiAmount;
	 	private Boolean cashLoss;
	 	private BigDecimal missingItem;
	 	private BigDecimal wreckSalvageRc;
	 	private BigDecimal wreckSalvageWithoutRc;
	 	
	 	//Assessment on REPAIRs Basis
	 	private BigDecimal assssmentamountRepairBasis;
	 	private BigDecimal lessDeduction;
	 	private BigDecimal assessmentRepairBasis;
	 	private BigDecimal remarkAmount;
	 	
	 	//Assessment on TOTAL LOSS Basis
	 	private BigDecimal policyExcess;
	 	private BigDecimal assessmentTotalLoss;
	 	
	 	//Assessment on NET OF SALVAGE LOSS Basiswith RC
	 	private BigDecimal assessmentSalvageLossWithRc;
	 	//Assessment on NET OF SALVAGE LOSS Basiswithout RC
	 	private BigDecimal assessmentSalvageLossWoRc;
	 	
	 	//Assessment on Return to Invoice Basiswith RC
	 	private BigDecimal  assessmentReturnInvoiceWithRc;
	 	//Assessment on Return to Invoice Basiswithout RC
	 	private BigDecimal  assessmentReturnInvoiceWoRc;
	 	//Assessment on CASH LOSS on Repairs Basis
	 	private BigDecimal newPartCost;
	 	private BigDecimal damagePartCost; 
	 	private BigDecimal tax;
	 	private BigDecimal totalPartValue;
	 	private BigDecimal depreciation;
	 	private BigDecimal partDepreciation;
	 	private BigDecimal partDepreciationValue;
	 	private BigDecimal  labourCharges;
	 	private BigDecimal  subTotal;
	 	private BigDecimal  cashLossIndemnity;
	 	private BigDecimal  cashLossIndemnityValue;
	 	private BigDecimal  salvageValue;
	 	private BigDecimal  excessClause;
	 	private BigDecimal  imtLiability;
	 	private BigDecimal assessmentCashLossRepairsBasis;
	 	@Column(name = "jasper_html", columnDefinition = "TEXT")
	 	private String jasperHtml;
	 	
	 @Column(name = "created_dtm", updatable = false)
    private Timestamp createdDtm = new Timestamp(System.currentTimeMillis());

    @Column(name = "updated_dtm")
    private Timestamp updatedDtm;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;
    
    @Column(name = "show_repairs")
    private Boolean showRepairs = true;

    @Column(name = "show_total_loss")
    private Boolean showTotalLoss = true;

    @Column(name = "show_salvage_rc")
    private Boolean showSalvageRC = true;

    @Column(name = "show_salvage_no_rc")
    private Boolean showSalvageNoRC = true;

    @Column(name = "show_rti_rc")
    private Boolean showRTIRC = true;

    @Column(name = "show_rti_no_rc")
    private Boolean showRTINoRC = true;

    @Column(name = "show_cash_loss")
    private Boolean showCashLoss = true;

    @Column(name = "show_summary")
    private Boolean showSummary = true;
}

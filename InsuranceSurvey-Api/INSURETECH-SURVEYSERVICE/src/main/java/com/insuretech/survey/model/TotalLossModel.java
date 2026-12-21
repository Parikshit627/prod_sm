package com.insuretech.survey.model;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class TotalLossModel {
	
 	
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
 	private String jasperHtml;
 // Individual section toggles
 	private Boolean showRepairs;
 	private Boolean showTotalLoss;
 	private Boolean showSalvageRC;
 	private Boolean showSalvageNoRC;
 	private Boolean showRTIRC;
 	private Boolean showRTINoRC;
 	private Boolean showCashLoss;
 	private Boolean showSummary;
}
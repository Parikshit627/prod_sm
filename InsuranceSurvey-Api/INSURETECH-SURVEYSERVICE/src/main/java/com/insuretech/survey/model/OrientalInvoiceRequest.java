package com.insuretech.survey.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import lombok.Data;

@Data
public class OrientalInvoiceRequest {

	 private String gstType;
	    private String invoiceNumber;
	    private LocalDate invoiceDate;
	    private BigDecimal invoiceAmount;
	    private BigDecimal invoiceGstAmount;
	    private List<OrientalLineItemRequest> lineItemRequests;
}

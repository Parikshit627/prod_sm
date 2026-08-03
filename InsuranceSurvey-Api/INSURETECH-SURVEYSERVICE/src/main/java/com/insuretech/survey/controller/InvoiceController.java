package com.insuretech.survey.controller;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.insuretech.survey.entity.Invoice;
import com.insuretech.survey.model.InvoiceModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.service.InvoiceService;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/invoice")
public class InvoiceController {

	@Autowired
	InvoiceService invoiceService;

	// ✅ Save a new Invoice
	@PostMapping("/save/Invoice")
	public ResponseModel saveInvoice(@RequestBody InvoiceModel invoice) {
		ResponseModel saved = invoiceService.save(invoice);
		return saved;
	}

//    @GetMapping("/flat/{id}")
//    public ResponseModel getFlatInvoiceById(@PathVariable Long id) {
//        ResponseModel response = invoiceService.findFlatById(id);
//            return response;
//        
//    }
    
	//kishore change
	@GetMapping("/getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter")
	public ResponseModel getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter(
	        @RequestParam String companyGenId,
	        @RequestParam(required = false) String referenceNumber,
	        @RequestParam(required = false) String subjectMatter,
	        @RequestParam(required = false) String invoiceType,
	        @RequestParam(defaultValue = "0") int page,  // Added for pagination
	        @RequestParam(defaultValue = "10") int size  // Added for pagination
	) {
	    String methodName = "getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter";
	    ResponseModel model = new ResponseModel();
	    try {
	        log.info("Request : Finding All Invoice By CompanyGenId: " + companyGenId + 
	                 ", Page: " + page + ", Size: " + size + 
	                 " Method Name: " + methodName + " Class : " + this.getClass());
	        
	        // Pass page and size to the service
	        model = invoiceService.getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter(
	                companyGenId, referenceNumber, subjectMatter, invoiceType, page, size);

	    } catch (Exception e) {
	        log.error("An error occurred while Finding All Invoice By CompanyGenId " + companyGenId + " " + e.getMessage(),
	                " Method Name: " + methodName + " Class : " + this.getClass());
	        model.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        model.setMessage("Error: " + e.getMessage());
	    }
	    return model;
	}
	
	//kishore end
	@GetMapping("/deleteItemByRefrenceIdAndCompanyGenIdAndSNo")
	public ResponseModel deleteItemByRefrenceIdAndCompanyGenIdAndSNo(@RequestParam String referenceId,
			@RequestParam String companyGenId, @RequestParam String sNo) {
		ResponseModel response = invoiceService.deleteItemByRefrenceIdAndCompanyGenIdAndSNo(referenceId, companyGenId,
				sNo);
		return response;
	}
	
	
	@GetMapping("/searchInvoice")
	public ResponseModel searchInvoice(
	        @RequestParam String companyGenId,
	        @RequestParam String searchText) {

	    return invoiceService.searchInvoices(
	            companyGenId,
	            searchText);
	}
	
	// ✅ ADD this in InvoiceController.java
	// Also add to imports:  import org.springframework.web.bind.annotation.PutMapping;

	@PostMapping("/updatePaymentFields")
	public ResponseModel updatePaymentFields(
	        @RequestParam String invoiceNo,
	        @RequestParam String companyGenId,
	        @RequestParam(required = false) Double received,
	        @RequestParam(required = false) String dated,
	        @RequestParam(required = false) Double expenses,
	        @RequestParam(required = false) Double tds,
	        @RequestParam(required = false) String paymentReference
	        ) {

	    ResponseModel response = new ResponseModel();
	    String methodName = "updatePaymentFields";

	    try {
	        log.info("Request: updatePaymentFields invoiceNo: {} Method: {}", invoiceNo, methodName);
	        response = invoiceService.updatePaymentFields(invoiceNo, companyGenId, received, dated, expenses,tds,paymentReference);
	    } catch (Exception e) {
	        log.error("Error in updatePaymentFields: {} Method: {}", e.getMessage(), methodName);
	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error: " + e.getMessage());
	    }

	    return response;
	}

}

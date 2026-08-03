package com.insuretech.survey.service;

import com.insuretech.survey.model.InvoiceModel;
import com.insuretech.survey.model.ResponseModel;

public interface InvoiceService {

	ResponseModel save(InvoiceModel invoice);
//	ResponseModel findFlatById(Long id);
	//ResponseModel getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter(String companyGenId, String referenceNumber, String subjectMatter,String invoiceType);
	//kishore change
	ResponseModel getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter(
	        String companyGenId, String referenceNumber, String subjectMatter, String invoiceType, int page, int size);
	
	//kishore end
	InvoiceModel generateInvoiceNo(InvoiceModel invoiceModel);
	
	ResponseModel deleteItemByRefrenceIdAndCompanyGenIdAndSNo(String referenceId, String companyGenId, String sNo);
	
	ResponseModel searchInvoices(
	        String companyGenId,
	        String searchText);
	
	ResponseModel updatePaymentFields(String invoiceNo, String companyGenId,
            Double received, String dated,
            Double expenses, Double tds,String paymentReference);
}

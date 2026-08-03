package com.insuretech.survey.repo;

import java.util.List;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.Invoice;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long>{
	
    // --- LEGACY METHODS (DO NOT TOUCH - Keeps other flows working) ---
	List<Invoice> findByCompanyGenId(String companyGenId);
	Invoice findByInvoiceNo(String invoiceNo);
	List<Invoice> findByCompanyGenIdAndReferenceNumber(String companyGenId, String referenceNumber);
	List<Invoice> findByCompanyGenIdAndReferenceNumberAndInvoiceType(String companyGenId, String referenceNumber,String invoiceType);
	Invoice findByReferenceNumber(String referenceNumber);
	List<Invoice> findByCompanyGenIdAndSubjectMatter(String companyGenId, String subjectMatter);
	List<Invoice> findByCompanyGenIdAndSubjectMatterAndInvoiceType(String companyGenId, String subjectMatter,String invoiceType);
	List<Invoice> findByCompanyGenIdOrderByIdAsc(String companyGenId);
	List<Invoice> findByCompanyGenIdAndInvoiceTypeOrderByIdAsc(String companyGenId,String invoiceType);

    // --- NEW PAGINATION METHODS (For Accounts Dashboard) ---
    Page<Invoice> findByCompanyGenIdOrderByIdAsc(String companyGenId, Pageable pageable);

    Page<Invoice> findByCompanyGenIdAndInvoiceTypeOrderByIdAsc(String companyGenId, String invoiceType, Pageable pageable);
    
    Page<Invoice> findByCompanyGenIdAndReferenceNumber(String companyGenId, String referenceNumber, Pageable pageable);
    
    Page<Invoice> findByCompanyGenIdAndReferenceNumberAndInvoiceType(String companyGenId, String referenceNumber, String invoiceType, Pageable pageable);

    Page<Invoice> findByCompanyGenIdAndSubjectMatter(String companyGenId, String subjectMatter, Pageable pageable);
    
    Page<Invoice> findByCompanyGenIdAndSubjectMatterAndInvoiceType(String companyGenId, String subjectMatter, String invoiceType, Pageable pageable);
    
    //////////////////////////////////////////////////////////////////////
    ///by aayush
    @Query("""
    		SELECT i
    		FROM Invoice i
    		WHERE i.companyGenId = :companyGenId
    		AND (
    		    UPPER(i.invoiceNo) LIKE CONCAT('%',UPPER(:searchText),'%')
    		    OR UPPER(i.referenceNumber) LIKE CONCAT('%',UPPER(:searchText),'%')
    		    OR UPPER(i.subjectMatter) LIKE CONCAT('%',UPPER(:searchText),'%')
    		    OR UPPER(i.insuranceInfo.policyNumber) LIKE CONCAT('%',UPPER(:searchText),'%')
    			OR UPPER(i.insuranceInfo.claimNumber) LIKE CONCAT('%',UPPER(:searchText),'%')
    		)
    		ORDER BY i.id ASC
    		""")
    		List<Invoice> searchInvoices(
    		        @Param("companyGenId") String companyGenId,
    		        @Param("searchText") String searchText);
    
 

    @Modifying
    @Query("""
        UPDATE Invoice i
        SET i.received = :received,
            i.dated    = :dated,
            i.expenses = :expenses,
            i.loss     = :loss,
            i.tds      = :tds,
            i.paymentReference = :paymentReference
        WHERE i.invoiceNo = :invoiceNo
        AND   i.companyGenId = :companyGenId
    """)
    int updatePaymentFields(
        @Param("invoiceNo")    String invoiceNo,
        @Param("companyGenId") String companyGenId,
        @Param("received")     Double received,
        @Param("dated")        String dated,
        @Param("expenses")     Double expenses,
        @Param("loss")         Double loss,
        @Param("tds")          Double tds,
        @Param("paymentReference") String paymentReference
    );
    
	Invoice findByInvoiceNoAndCompanyGenId(String invoiceNo, String companyGenId);
}	
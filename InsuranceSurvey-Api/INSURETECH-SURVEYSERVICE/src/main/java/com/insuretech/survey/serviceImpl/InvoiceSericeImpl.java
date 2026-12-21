package com.insuretech.survey.serviceImpl;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.BeanUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.insuretech.survey.constant.CommonConstants;
import com.insuretech.survey.entity.CattleIntimationDetails;
import com.insuretech.survey.entity.Consignee;
import com.insuretech.survey.entity.Consigner;
import com.insuretech.survey.entity.InsuranceInfo;
import com.insuretech.survey.entity.Invoice;
import com.insuretech.survey.entity.InvoiceNoCounter;
import com.insuretech.survey.entity.Item;
import com.insuretech.survey.entity.Receiver;
import com.insuretech.survey.entity.Registered;
import com.insuretech.survey.entity.UserSurveyorBasicDetails;
import com.insuretech.survey.model.InvoiceModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.service.InvoiceService;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class InvoiceSericeImpl extends AbstractMasterRepository implements InvoiceService {

	@Override
	@Transactional(rollbackFor = Exception.class)
	public ResponseModel save(InvoiceModel invoiceModel) {

		ResponseModel response = new ResponseModel();

		  try {
		        log.info("✅ [START] SaveOrUpdate Invoice process started for Invoice No: {}", invoiceModel.getInvoiceNo());

//		        Invoice invoice = invoiceRepository.findByInvoiceNo(invoiceModel.getInvoiceNo());
		        
//		        UserSurveyorBasicDetails userSurveyorBasicDetails = new UserSurveyorBasicDetails();
//		        		
//		       if(invoiceModel.getReferenceNumber() != null) {
//		    	  userSurveyorBasicDetails = userSurveyorBasicDetailsRepo.findByReferenceNo(invoiceModel.getReferenceNumber());
//			    }else if(invoiceModel.getSubjectMatter() != null) {
//			      userSurveyorBasicDetails = userSurveyorBasicDetailsRepo.findByAsset(invoiceModel.getSubjectMatter());
//				}
		       
		        
 Invoice invoice = invoiceRepository.findByReferenceNumber(invoiceModel.getReferenceNumber());
		        
		        boolean isUpdate = true;
		        
		        if(invoice == null) {
		        	isUpdate = false;
		        }

		        if (!isUpdate) {

    invoice = new Invoice();

    // Invoice number blank hai to generate karo
    if (invoiceModel.getInvoiceNo() == null
            || invoiceModel.getInvoiceNo().trim().isEmpty()) {

        invoiceModel = generateInvoiceNo(invoiceModel);
    } else {

        // Manual invoice number duplicate check
        Invoice existingInvoice =
                invoiceRepository.findByInvoiceNo(invoiceModel.getInvoiceNo());

        if (existingInvoice != null) {
            response.setHttpStatus("error");
            response.setMessage("Invoice Number already exists.");
            return response;
        }
    }

    if (invoiceModel.getDate() != null
            && !invoiceModel.getDate().trim().isEmpty()) {

        invoice.setDate(invoiceModel.getDate());
    }

    invoice.setInvoiceNo(invoiceModel.getInvoiceNo());
    invoice.setCreatedBy(invoiceModel.getUserId());
    invoice.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
}
		        
		        // 1️⃣ Basic Fields
		        invoice.setUserId(invoiceModel.getUserId());
		        invoice.setCompanyGenId(invoiceModel.getCompanyGenId());
		        invoice.setInvoiceNo(invoiceModel.getInvoiceNo());
		        invoice.setDate(invoiceModel.getDate());
		       
		        invoice.setUpdatedBy(invoiceModel.getUserId());
		        invoice.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
//		        invoice.setDate(invoiceModel.getDate());
		        
		        invoice.setReferenceNumber(invoiceModel.getReferenceNumber());
		        invoice.setSubjectMatter(invoiceModel.getSubjectMatter());
		        invoice.setBranch(invoiceModel.getBranch());  
		        invoice.setBillToOption(invoiceModel.getBillToOption());
		        invoice.setShippedToOption(invoiceModel.getShippedToOption());

		        invoice.setEstimate(invoiceModel.getEstimate());
		        invoice.setAssessment(invoiceModel.getAssessment());
		        invoice.setSubtotal(invoiceModel.getSubtotal());
		        invoice.setSgst(invoiceModel.getSgst());
		        invoice.setCgst(invoiceModel.getCgst());
		        invoice.setIgst(invoiceModel.getIgst());
		        invoice.setTotalValue(invoiceModel.getTotalValue());
		        invoice.setRoundoff(invoiceModel.getRoundoff());
		        invoice.setTotalValueWords(invoiceModel.getTotalValueWords());
		        invoice.setPaymentInfo(invoiceModel.getPaymentInfo());
		        invoice.setUserCompanyCode(invoiceModel.getUserCompanyCode());

		        
		        if (invoiceModel.getConsigner() != null) {
		            Consigner consigner = new Consigner();
		            BeanUtils.copyProperties(invoiceModel.getConsigner(), consigner);
		            invoice.setConsigner(consigner);
		        }

		     // Receiver
		        if (invoiceModel.getReceiver() != null) {
		            Receiver receiver = new Receiver();
		            BeanUtils.copyProperties(invoiceModel.getReceiver(), receiver);
		            invoice.setReceiver(receiver);
		        }

		     // Consignee
		        if (invoiceModel.getConsignee() != null) {
		            Consignee consignee = new Consignee();
		            BeanUtils.copyProperties(invoiceModel.getConsignee(), consignee);
		            invoice.setConsignee(consignee);
		        }

		        // 5️⃣ Insurance Info
		        if (invoiceModel.getInsuranceInfo() != null) {
		            InsuranceInfo insuranceInfo = new InsuranceInfo();
		            BeanUtils.copyProperties(invoiceModel.getInsuranceInfo(), insuranceInfo);
		            invoice.setInsuranceInfo(insuranceInfo);
		        }
		        invoice.setInvoiceType(invoiceModel.getInvoiceType());
		        invoice.setInsurenceGenId(invoiceModel.getInsurenceGenId());
		        
		        invoice.setRemark(invoiceModel.getRemark()); 
		        ///////////////////////////////////////////////////////aayush////////////
		        invoice.setIdvAmount(invoiceModel.getIdvAmount());
		        invoice.setVehicleType(invoiceModel.getVehicleType());
		        invoice.setAssessedAmount(invoiceModel.getAssessedAmount());
		        invoice.setEstimatedAmount(invoiceModel.getEstimatedAmount());
		        invoice.setProfessionalFeeType(invoiceModel.getProfessionalFeeType());
		        // 7️⃣ Save invoice
		        Invoice saved = invoiceRepository.save(invoice);
		        
		        List<Item> itemList = itemRepo.findByInvoiceId(saved.getId());

		        if (!itemList.isEmpty()) {
		        	List<Item> existingItems = itemRepo.findByInvoiceId(saved.getId());
//		        	List<ItemModel> newItemModels = invoiceModel.getItems();
		        	List<Item> finalItemsToSave = new ArrayList<>();

		        	for (int i = 0; i < invoiceModel.getItems().size(); i++) {
//		        	    ItemModel itemModel = newItemModels.get(i);

		        	    if (i < existingItems.size()) {
		        	        // Update existing item
		        	        Item existingItem = existingItems.get(i);
		        	        BeanUtils.copyProperties(invoiceModel.getItems().get(i), existingItem, "id", "invoiceId");
		        	        finalItemsToSave.add(existingItem);
		        	    } else {
		        	        // Create new item
		        	        Item newItem = new Item();
		        	        BeanUtils.copyProperties(invoiceModel.getItems().get(i), newItem);
		        	        newItem.setInvoiceId(saved.getId()); // Set foreign key to invoice
		        	        finalItemsToSave.add(newItem);
		        	    }
		        	}

		        	// Save all updated and new items
		        	itemList = itemRepo.saveAll(finalItemsToSave);
		        } else {
		            // Save new items
		            List<Item> newItems = invoiceModel.getItems().stream().map(model -> {
		                Item item = new Item();
		                BeanUtils.copyProperties(model, item);
		                item.setInvoiceId(saved.getId());  // Link the item to the saved invoice
		                return item;
		            }).collect(Collectors.toList());

		            itemList = itemRepo.saveAll(newItems);
		        }


////		        // 6️⃣ Handle Items (clear and replace)
////		        if (invoice.getItems() == null) {
////		            invoice.setItems(new ArrayList<>()); // Initialize for new invoices
////		        }
////		        if (isUpdate) {
////		            invoice.getItems().clear(); // Clear existing items (triggers orphanRemoval)
////		        }
////		        List<Item> itemList = invoice.getItems(); // existing managed list
////
////		        for (com.insuretech.survey.model.Item itemModel : invoiceModel.getItems()) {
////		            Item item;
////
////		            if (itemModel.getId() != 0L) {
////		                // Try to find the existing item by ID and invoice
////		                Optional<Item> existingItemOpt = itemRepo.findByIdAndInvoiceId(itemModel.getId(), invoice.getId());
////		                
////		                if (existingItemOpt.isPresent()) {
////		                    // Item exists → update it
////		                    item = existingItemOpt.get();
////		                } else {
////		                    // Not found → create new item
////		                    item = new Item();
////		                    item.setInvoiceId(invoice.getId());                    
////		                    itemList.add(item);
////		                }
////		            } else {
////		                // New item (no ID) → create and add
////		                item = new Item();
////		                item.setInvoiceId(invoice.getId());
////		                itemList.add(item);
////		            }
//
//		            // Common set/update fields
//		            item.setDescription(itemModel.getDescription());
//		            item.setHsn(itemModel.getHsn());
//		            item.setQty(itemModel.getQty());
//		            item.setPrice(itemModel.getPrice());
//		            item.setTaxable(itemModel.getTaxable());
//		            item.setGst(itemModel.getGst());
//		            item.setTotal(itemModel.getTotal());
//		        }
//
//		        invoice.setItems(itemList);


		        // 8️⃣ Build response model
		        InvoiceModel savedModel = new InvoiceModel();
		        savedModel.setUserId(saved.getUserId());
		        savedModel.setCompanyGenId(saved.getCompanyGenId());
		        savedModel.setInvoiceNo(saved.getInvoiceNo());
		        savedModel.setDate(saved.getDate());
		        savedModel.setReferenceNumber(saved.getReferenceNumber());
		        savedModel.setBillToOption(saved.getBillToOption());
		        savedModel.setShippedToOption(saved.getShippedToOption());
		        savedModel.setRemark(saved.getRemark());
		        savedModel.setSubjectMatter(saved.getSubjectMatter());
		        savedModel.setUserCompanyCode(saved.getUserCompanyCode());
		        savedModel.setEstimate(saved.getEstimate());
		        savedModel.setAssessment(saved.getAssessment());

		     // Set nested objects in response
		     // Set nested objects in response - ENTITY TO MODEL

		     // Consigner
		     if (saved.getConsigner() != null) {
		         com.insuretech.survey.model.Consigner consignerModel =
		                 new com.insuretech.survey.model.Consigner();

		         BeanUtils.copyProperties(saved.getConsigner(), consignerModel);

		         savedModel.setConsigner(consignerModel);
		     }

		     // Receiver
		     if (saved.getReceiver() != null) {
		         com.insuretech.survey.model.Receiver receiverModel =
		                 new com.insuretech.survey.model.Receiver();

		         BeanUtils.copyProperties(saved.getReceiver(), receiverModel);

		         savedModel.setReceiver(receiverModel);
		     }

		     // Consignee
		     if (saved.getConsignee() != null) {
		         com.insuretech.survey.model.Consignee consigneeModel =
		                 new com.insuretech.survey.model.Consignee();

		         BeanUtils.copyProperties(saved.getConsignee(), consigneeModel);

		         savedModel.setConsignee(consigneeModel);
		     }

		     // InsuranceInfo
		     if (saved.getInsuranceInfo() != null) {
		         com.insuretech.survey.model.InsuranceInfo insuranceInfoModel =
		                 new com.insuretech.survey.model.InsuranceInfo();

		         BeanUtils.copyProperties(saved.getInsuranceInfo(), insuranceInfoModel);

		         savedModel.setInsuranceInfo(insuranceInfoModel);
		     }

		        // Set branch
		        savedModel.setBranch(saved.getBranch());
		        savedModel.setSubtotal(saved.getSubtotal());
		        savedModel.setSgst(saved.getSgst());
		        savedModel.setCgst(saved.getCgst());
		        savedModel.setIgst(saved.getIgst());

		        savedModel.setTotalValue(saved.getTotalValue());
		        savedModel.setRoundoff(saved.getRoundoff());
		        savedModel.setTotalValueWords(saved.getTotalValueWords());

		        savedModel.setPaymentInfo(saved.getPaymentInfo());

		        savedModel.setIdvAmount(saved.getIdvAmount());
		        savedModel.setVehicleType(saved.getVehicleType());
		        savedModel.setAssessedAmount(saved.getAssessedAmount());
		        savedModel.setEstimatedAmount(saved.getEstimatedAmount());
		        savedModel.setProfessionalFeeType(saved.getProfessionalFeeType());

		        savedModel.setCreatedBy(saved.getCreatedBy());
		        savedModel.setCreatedDtm(saved.getCreatedDtm());
		        savedModel.setUpdatedBy(saved.getUpdatedBy());
		        savedModel.setUpdatedDtm(saved.getUpdatedDtm());
		        
		        savedModel.setItems(invoiceModel.getItems());
		        
		        //kishore change 10-12-2026
		        
		        if (invoiceModel.getInvoiceType() != null
		                && invoiceModel.getInvoiceType().equalsIgnoreCase(CommonConstants.INVOICE_TYPE_CATTLE)) {

		            CattleIntimationDetails cattleIntimationDetails = null;

		            if (invoiceModel.getReferenceNumber() != null) {
		                cattleIntimationDetails = cattleIntimationDetailsRepo.findByReferenceNo(invoiceModel.getReferenceNumber());
		            } else if (invoiceModel.getSubjectMatter() != null) {
		                cattleIntimationDetails = cattleIntimationDetailsRepo.findByAssetDetail(invoiceModel.getSubjectMatter());
		            }
		            if (cattleIntimationDetails != null) {
		                cattleIntimationDetails.setCurrentStatus(CommonConstants.CLOSED_STATUS);
		                cattleIntimationDetailsRepo.save(cattleIntimationDetails);
		            }

		        } else if (invoiceModel.getInvoiceType() != null
		                && invoiceModel.getInvoiceType().equalsIgnoreCase("pi")) {
		            // PI & Valuation status is closed via INSURETECH-MISCSERVICE (/inspection/updateInspectionStatus)
		            log.info("PI & Valuation invoice saved for ReferenceNo: {}", invoiceModel.getReferenceNumber());

		        } else {

		            UserSurveyorBasicDetails userSurveyorBasicDetails = null;

		            if (invoiceModel.getReferenceNumber() != null) {
		                userSurveyorBasicDetails = userSurveyorBasicDetailsRepo.findByReferenceNo(invoiceModel.getReferenceNumber());
		            } else if (invoiceModel.getSubjectMatter() != null) {
		                userSurveyorBasicDetails = userSurveyorBasicDetailsRepo.findByAsset(invoiceModel.getSubjectMatter());
		            }
		            if (userSurveyorBasicDetails != null) {
		                userSurveyorBasicDetails.setCurrentStatus(CommonConstants.CLOSED_STATUS);
		                userSurveyorBasicDetailsRepo.save(userSurveyorBasicDetails);
		            }
		        }
		        
		        //kishore change end 12-12-2026
		        
		        

		        response.setHttpStatus("OK");
		        response.setMessage(isUpdate ? "Invoice updated successfully." : "Invoice created successfully.");
		        response.setData(savedModel);

		        log.info("✅ [END] Invoice {} successfully. Invoice No: {}", (isUpdate ? "updated" : "created"), saved.getInvoiceNo());

		    } catch (Exception e) {
		        log.error("❌ [Error] Failed to process invoice. Reason: ", e);
		        response.setHttpStatus("error");
		        //response.setMessage("Something went wrong while saving the invoice.");
		        response.setMessage("Error : " + e.getLocalizedMessage());
		        response.setData(null);
		    }

		return response;
	}
    
	//kishore start
	@Override
	public ResponseModel getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter(
	        String companyGenId, String referenceNumber, String subjectMatter, String invoiceType, int page, int size) {
	    
	    String methodName = "getAllInvoiceByCompanyGenId";
	    ResponseModel response = new ResponseModel();
	    try {
	        log.info("Request : Finding All Invoice By CompanyGenId " + companyGenId + " Method Name: " + methodName);
	        
	        if (companyGenId == null || companyGenId.trim().equals("")) {
	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
	            response.setMessage("Invalid Parameter: companyGenId is required");
	            return response;
	        }

	        
	        Pageable pageable = PageRequest.of(page, size);
	        Page<Invoice> invoicePage;

	        
	        if (referenceNumber != null && !referenceNumber.isEmpty()) {
	            referenceNumber = referenceNumber.toUpperCase();
	            if (invoiceType != null && invoiceType.equalsIgnoreCase(CommonConstants.INVOICE_TYPE_CATTLE)) {
	                invoicePage = invoiceRepository.findByCompanyGenIdAndReferenceNumberAndInvoiceType(companyGenId, referenceNumber, invoiceType, pageable);
	            } else {
	                invoicePage = invoiceRepository.findByCompanyGenIdAndReferenceNumber(companyGenId, referenceNumber, pageable);
	            }
	        } 
	        else if (subjectMatter != null && !subjectMatter.isEmpty()) {
	            subjectMatter = subjectMatter.toUpperCase();
	            if (invoiceType != null && invoiceType.equalsIgnoreCase(CommonConstants.INVOICE_TYPE_CATTLE)) {
	                invoicePage = invoiceRepository.findByCompanyGenIdAndSubjectMatterAndInvoiceType(companyGenId, subjectMatter, invoiceType, pageable);
	            } else {
	                invoicePage = invoiceRepository.findByCompanyGenIdAndSubjectMatter(companyGenId, subjectMatter, pageable);
	            }
	        } 
	        else {
	            
	            if (invoiceType != null && invoiceType.equalsIgnoreCase(CommonConstants.INVOICE_TYPE_CATTLE)) {
	                invoicePage = invoiceRepository.findByCompanyGenIdAndInvoiceTypeOrderByIdAsc(companyGenId, invoiceType, pageable);
	            } else {
	                invoicePage = invoiceRepository.findByCompanyGenIdOrderByIdAsc(companyGenId, pageable);
	            }
	        }

	        
	        if (invoicePage != null && invoicePage.hasContent()) {
	            List<Invoice> invoiceList = invoicePage.getContent();
	            
	            // If items are needed for the specific records returned
	            for (Invoice inv : invoiceList) {
	                List<Item> items = itemRepo.findByInvoiceId(inv.getId());
	                inv.setItems(items);
	            }

	            
	            Map<String, Object> pageData = new HashMap<>();
	            pageData.put("invoices", invoiceList);
	            pageData.put("totalElements", invoicePage.getTotalElements()); 
	            pageData.put("totalPages", invoicePage.getTotalPages());
	            pageData.put("currentPage", invoicePage.getNumber());

	            response.setData(pageData);
	            response.setHttpStatus(HttpStatus.OK);
	            response.setMessage("Data get Successfully");
	        } else {
	            response.setHttpStatus(HttpStatus.NO_CONTENT);
	            response.setMessage("No Data Found");
	        }

	    } catch (Exception e) {
	        log.error("An error occurred in " + methodName + ": " + e.getMessage());
	        e.printStackTrace();
	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error : " + e.getLocalizedMessage());
	    }
	    return response;
	}
    
	// kishore end
	@Override
	@Transactional(rollbackFor = Exception.class)
	public InvoiceModel generateInvoiceNo(InvoiceModel invoiceModel) {
		String methodName = "generateInvoiceNo";
		String result = "";
		String invoiceNo = "";
		String formattedCounter = "";
		Map<String, String> map = new HashMap<>();
		try {
			log.info("Request : generate next invoiceNo  for : companyGenId " + invoiceModel.getCompanyGenId()
					+ "  Method Name" + methodName + " Class : " + this.getClass());

			if (invoiceModel.getCompanyGenId() == null || invoiceModel.getCompanyGenId().trim().equals("")) {
				log.info("Response : Invalid paramater for : companyGenId " + invoiceModel.getCompanyGenId()
						+ "  Method Name" + methodName + " Class : " + this.getClass());
				return invoiceModel;
			}

			Registered registered = registeredRepo.findByCompanyRegGenIdAndRegCodeIsNotNull(invoiceModel.getCompanyGenId());
			if (registered == null) {
				log.info("Response : No registation found by companyGenId : " + invoiceModel.getCompanyGenId()
				+ "  Method Name" + methodName + " Class : " + this.getClass());
				return invoiceModel;
			}
			// financial year
			Calendar calendar = Calendar.getInstance();
			int currentYear = calendar.get(Calendar.YEAR) % 100;
			int nextYearShort = (currentYear + 1) % 100;
			String financialYear = String.format("%02d", currentYear) + "-" + String.format("%02d", nextYearShort);

			InvoiceNoCounter invoiceNoCounter = invoiceNoCounterRepo.findByCompanyGenId(invoiceModel.getCompanyGenId());
			if (invoiceNoCounter == null) {
				invoiceNoCounter = new InvoiceNoCounter();
				invoiceNoCounter.setCompanyGenId(invoiceModel.getCompanyGenId());
				invoiceNoCounter.setCounter(0L);
				invoiceNoCounter.setCreatedBy(invoiceModel.getCompanyGenId());
				invoiceNoCounter.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
				invoiceNoCounter.setUpdatedBy(invoiceModel.getCompanyGenId());
				invoiceNoCounter.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));

			} else {
//				String dateStr = currentYear + "-03-31 23:59:59";
//				Timestamp march31EndTimestamp = Timestamp.valueOf(dateStr);
//				Timestamp updatedDtm = invoiceNoCounter.getUpdatedDtm();
//				Timestamp currentTimestamp = new Timestamp(System.currentTimeMillis());
//
//				if (!updatedDtm.after(march31EndTimestamp) && currentTimestamp.after(march31EndTimestamp)) {
//					invoiceNoCounter.setCounter(0L);
//				}
				invoiceNoCounter.setUpdatedBy(invoiceModel.getCompanyGenId());
				invoiceNoCounter.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
			}
			invoiceNoCounter.setCounter(invoiceNoCounter.getCounter() + 1);
			formattedCounter = String.format("%05d", invoiceNoCounter.getCounter());
			

			// abbrevation/financial year/counter
			invoiceNo = registered.getRegAbbreviation() + "/" + financialYear + "/" + formattedCounter;
			invoiceNoCounter.setRegCode(registered.getRegCode());
			invoiceNoCounter.setInvoiceNo(invoiceNo);
			invoiceModel.setInvoiceNo(invoiceNo);
            
			invoiceNoCounterRepo.save(invoiceNoCounter);
			log.info("invoiceNo  generated successfully , invoiceNo :  " + invoiceNo + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("error on -- generate invoiceNo  for : companyGenId : " + invoiceModel.getCompanyGenId()
					+ "Method Name" + methodName + " Class : " + this.getClass());
			e.printStackTrace();
		}
		return invoiceModel;
	}

	@Override
	public ResponseModel deleteItemByRefrenceIdAndCompanyGenIdAndSNo(String referenceId, String companyGenId,
			String sNo) { 
		ResponseModel response = new ResponseModel();
		String methodName = "deleteItemByRefrenceIdAndCompanyGenIdAndSNo";
		
		try {
		        log.info("✅ [START] delete Item By RefrenceId: " + referenceId + " companyGenId: " + companyGenId + " Item sNo need to delete: " + sNo);

		        List<Invoice> invoiceList = invoiceRepository.findByCompanyGenIdAndReferenceNumber(companyGenId, referenceId);

		        if(invoiceList.size() >= 0) {
		        	Invoice invoice = invoiceList.get(invoiceList.size()-1);
		        	
		        	List<Item> items = itemRepo.findByInvoiceId(invoice.getId());
		        	
		        	int index = Integer.parseInt(sNo);
		        	// Validate index
		            if (index < 0 || index >= items.size()) {
		            	response.setHttpStatus(HttpStatus.NO_CONTENT);
				        response.setMessage("error, Invalid index: " + index);
		            }

		            // Remove the item at the specified index
		            Item item =  items.get(index);
		            itemRepo.deleteById(item.getId());
		        	
		        	response.setHttpStatus(HttpStatus.OK);
			        response.setMessage("Item deleted successfully");
			        
			        log.info("Respond : Data Updateds in db for Invoice By CompanyGenId " + companyGenId + "  Method Name"
			                + methodName + " Class : " + this.getClass());
		        }else {
			        response.setHttpStatus(HttpStatus.NO_CONTENT);
			        response.setMessage("No Data Found in db ");

			        log.info("Respond : No Data Found in db for Invoice By CompanyGenId " + companyGenId + "  Method Name"
			                + methodName + " Class : " + this.getClass());
			    }
		}catch (Exception e) {
			log.error("delete Item By RefrenceId: " + referenceId + " companyGenId: " + companyGenId + " Item sNo need to delete: "+ sNo
			+ "Method Name" + methodName + " Class : " + this.getClass());
			response.setMessage("Error : " + e.getLocalizedMessage());
			e.printStackTrace();
		}
		        
		return response;
	}

//
//@Override
//public String updateCounter(InvoiceModel invoiceModel) {
//	String methodName = "updateCounter";
//	Map<String,String> map=new HashMap<>();
//	try {
//		log.info("Request : updateCounter for : companyGenId " + invoiceModel.getCompanyGenId() + "  Method Name"
//				+ methodName + " Class : " + this.getClass());
//
//		if (invoiceModel.getCompanyGenId() == null || invoiceModel.getCompanyGenId().trim().equals("")) {
//			log.info("Response : Invalid paramater for : companyGenId " + invoiceModel.getCompanyGenId() + "  Method Name"
//					+ methodName + " Class : " + this.getClass());
//			
//			return "failure";
//		}
//		
//		// financial year
//		Calendar calendar = Calendar.getInstance();
//		int currentYear = calendar.get(Calendar.YEAR) % 100;
//		int nextYearShort = (currentYear + 1) % 100;
//		String financialYear = String.format("%02d", currentYear) + "-" + String.format("%02d", nextYearShort);
//        
//		InvoiceNoCounter invoiceNoCounter = invoiceNoCounterRepo.findByRegCodeAndCompanyGenId(invoiceModel.getRegCode(), invoiceModel.getCompanyGenId());
//		if (invoiceNoCounter == null) {
//			invoiceNoCounter = new InvoiceNoCounter();
//			invoiceNoCounter.setCompanyGenId(invoiceModel.getCompanyGenId());
//			invoiceNoCounter.setInvoiceNo(invoiceModel.getInvoiceNo());
//			invoiceNoCounter.setCounter(1L);
//		} else {
//			String dateStr = currentYear + "-03-31 23:59:59";
//			Timestamp march31EndTimestamp = Timestamp.valueOf(dateStr);
//			Timestamp updatedDtm = invoiceNoCounter.getUpdatedDtm();
//			Timestamp currentTimestamp = new Timestamp(System.currentTimeMillis());
//
//			if (!updatedDtm.after(march31EndTimestamp) && currentTimestamp.after(march31EndTimestamp)) {
//				invoiceNoCounter.setCounter(0L);
//			}
//			formattedCounter = String.format("%05d",invoiceNoCounter.getCounter()+1);
//		}
//		
//		// abbrevation/financial year/counter
//		invoiceNo = registered.getRegAbbreviation() + "/" + financialYear + "/" + formattedCounter;
//		map.put("invoiceNo", invoiceNo);
//		
//		response.setData(map);
//		response.setHttpStatus(HttpStatus.OK);
//		response.setMessage("invoiceNo  generated successfully regCode :" +regCode + " and companyGenId : " + companyGenId);
//		log.info("invoiceNo  generated successfully , invoiceNo :  "+invoiceNo + "  Method Name" + methodName + " Class : "
//				+ this.getClass());
//
//	} catch (Exception e) {
//		log.error("error on -- generate next invoiceNo  for : companyGenId : "+ companyGenId +"Method Name" + methodName + " Class : "
//				+ this.getClass());
//		e.printStackTrace();
//	}
//	return response;
//}

//	
//private InvoiceFlatResponse mapToFlatResponse(Invoice invoice) {
//    InvoiceFlatResponse dto = new InvoiceFlatResponse();
//    dto.setId(invoice.getId());
//    dto.setUserId(invoice.getUserId());
//    dto.setCompanyGenId(invoice.getCompanyGenId());
//    dto.setInvoiceNo(invoice.getInvoiceNo());
//    dto.setDate(invoice.getDate());
//
//    // Consigner
//    if (invoice.getConsigner() != null) {
//        dto.setConsigner(invoice.getConsigner());
//
////        dto.setConsignerName(invoice.getConsigner().getName());
////        dto.setConsignerEmail(invoice.getConsigner().getEmail());
//    }
//
//    // Receiver
//    if (invoice.getReceiver() != null) {
//        dto.setReceiver(invoice.getReceiver());
//
//    }
//
//    // Consignee
//    if (invoice.getConsignee() != null) {
//        dto.setConsignee(invoice.getConsignee());
//    }
//
//    // Insurance Info
//    if (invoice.getInsuranceInfo() != null) {
//        dto.setInsuranceInfo(invoice.getInsuranceInfo());
//
//    }
//
//    // Totals
//    dto.setTotalValue(invoice.getTotalValue());
//
//    return dto;
//}
//
//
//
//@Override
//public ResponseModel findFlatById(Long id) { 
//	
//	ResponseModel response = new ResponseModel();
//    Optional<Invoice> optional = invoiceRepository.findById(id);
////System.out.println(optional);
//    if (optional.isPresent()) {
//        response.setHttpStatus("OK");
//        response.setMessage("Invoice found");
//        
//        response.setData(optional);
//    } else {
//        response.setHttpStatus("error");
//        response.setMessage("Invoice not found");
//        response.setData(null);
//    }
//
//    return response;
//}
	
	
	public static <T> T createInstance(Class<T> clazz) {
	    try {
	        return clazz.getDeclaredConstructor().newInstance();
	    } catch (Exception e) {
	        throw new RuntimeException(e);
	    }
	}

	@Override
	public ResponseModel searchInvoices(
	        String companyGenId,
	        String searchText) {

	    ResponseModel response = new ResponseModel();

	    try {

	        if (companyGenId == null || companyGenId.trim().isEmpty()) {
	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
	            response.setMessage("companyGenId is required");
	            return response;
	        }

	        List<Invoice> invoiceList =
	                invoiceRepository.searchInvoices(
	                        companyGenId,
	                        searchText);

	        if (invoiceList != null && !invoiceList.isEmpty()) {

	            for (Invoice inv : invoiceList) {
	                List<Item> items = itemRepo.findByInvoiceId(inv.getId());
	                inv.setItems(items);
	            }

	            response.setData(invoiceList);
	            response.setHttpStatus(HttpStatus.OK);
	            response.setMessage("Data Found");

	        } else {
	            response.setHttpStatus(HttpStatus.NO_CONTENT);
	            response.setMessage("No Data Found");
	        }

	    } catch (Exception e) {
	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error : " + e.getLocalizedMessage());
	        e.printStackTrace();
	    }

	    return response;
	}

	
	// ✅ ADD this method in InvoiceSericeImpl.java

	@Override
	@Transactional(rollbackFor = Exception.class)
	public ResponseModel updatePaymentFields(String invoiceNo, String companyGenId,
	                                          Double received, String dated,
	                                          Double expenses, Double tds,String paymentReference) {
	    ResponseModel response = new ResponseModel();
	    String methodName = "updatePaymentFields";

	    try {
	        log.info("Request: updatePaymentFields invoiceNo: {} companyGenId: {}", invoiceNo, companyGenId);

	        // Validate inputs
	        if (invoiceNo == null || companyGenId == null) {
	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
	            response.setMessage("invoiceNo and companyGenId are required");
	            return response;
	        }

	        // Fetch invoice to get toReceive (finalAmount * 0.9)
	        Invoice invoice = invoiceRepository.findByInvoiceNoAndCompanyGenId(
	        	    invoiceNo,
	        	    companyGenId
	        	);
	        if (invoice == null) {
	            response.setHttpStatus(HttpStatus.NOT_FOUND);
	            response.setMessage("Invoice not found: " + invoiceNo);
	            return response;
	        }

	        // Re-derive loss server-side  →  toReceive = totalValue - (totalValue * 10%)
	        Double finalAmount = invoice.getTotalValue() != null ? invoice.getTotalValue() : 0.0;
	        Double tdsValue = (tds != null)
	                ? tds
	                : finalAmount * 0.10;
	        Double toReceive   = finalAmount - tds;
	        Double rec         = received  != null ? received  : 0.0;
	        Double exp         = expenses  != null ? expenses  : 0.0;
	        Double loss        = toReceive - rec;

	        int updated = invoiceRepository.updatePaymentFields(
	                invoiceNo, companyGenId, rec, dated, exp, loss,tdsValue,paymentReference);

	        if (updated == 0) {
	            response.setHttpStatus(HttpStatus.NOT_FOUND);
	            response.setMessage("No record updated. Check invoiceNo / companyGenId.");
	            return response;
	        }

	        // Return saved values to Angular
	        Map<String, Object> data = new HashMap<>();
	        data.put("invoiceNo",  invoiceNo);
	        data.put("received",   rec);
	        data.put("dated",      dated != null ? dated : "");
	        data.put("expenses",   exp);
	        data.put("toReceive",  toReceive);
	        data.put("loss",       loss);
	        data.put("tds", tdsValue);
	        data.put("paymentReference", paymentReference);

	        response.setData(data);
	        response.setHttpStatus(HttpStatus.OK);
	        response.setMessage("Payment details saved successfully");

	        log.info("Response: updatePaymentFields success for invoiceNo: {}", invoiceNo);

	    } catch (Exception e) {
	        log.error("Error in {} for invoiceNo: {} | {}", methodName, invoiceNo, e.getMessage());
	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error: " + e.getLocalizedMessage());
	    }

	    return response;
	}

}

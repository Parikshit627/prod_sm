package com.misc.serviceImpl;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.BeanUtils;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.misc.constant.CommonConstants;
import com.misc.entity.AboutClaim;
import com.misc.entity.AboutLoss;
import com.misc.entity.AboutLossLor;
import com.misc.entity.AnnexureCoverPage;
import com.misc.entity.CattleAnnexureChecklist;
import com.misc.entity.CattleConclusion;
import com.misc.entity.CattleIntimationDetails;
import com.misc.entity.InspectionCardField;
import com.misc.entity.InspectionMasterCard;
import com.misc.entity.MarineAboutPolicy;
import com.misc.entity.MarineAssessment;
import com.misc.entity.MarineAssessmentSheet;
import com.misc.entity.MarineCommunication;
import com.misc.entity.MarineEWayBillItem;
import com.misc.entity.MarineGrLrItem;
import com.misc.entity.MarineIncidentDetails;
import com.misc.entity.MarineInvoiceItem;
import com.misc.entity.MarineJirDetails;
import com.misc.entity.MarineJirInvoiceItem;
import com.misc.entity.ReferenceCattleIntimationDetails;
import com.misc.entity.ReferenceNoCounter;
import com.misc.model.InspectionCardModel;
import com.misc.model.InspectionFieldModel;
import com.misc.model.InspectionFullSheetModel;
import com.misc.model.MarineAssessmentModel;
import com.misc.model.MarineAssessmentSheetModel;
import com.misc.model.MarineEWayBillItemModel;
import com.misc.model.MarineGrLrItemModel;
import com.misc.model.MarineIncidentFullRequestModel;
import com.misc.model.MarineInvoiceItemModel;
import com.misc.model.MarineJirFullRequestModel;
import com.misc.model.MarineJirInvoiceItemModel;
import com.misc.model.MarineMetaDataModel;
import com.misc.model.MarinePolicyApiRequestModel;
import com.misc.model.MetaDataModel;
import com.misc.model.ReplicateMarineRequestModel;
import com.misc.model.ResponseModel;
import com.misc.model.TempReplicaListItemModel;
import com.misc.service.MarineService;


@Service
public class MarineServiceImpl extends AbstractMasterRepository implements MarineService {
 
	Logger log = LoggerFactory.getLogger(CattleServiceImpl.class);
	
    
    //kishore start
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveMarineIncidentDetails(MarineIncidentFullRequestModel request) {

        ResponseModel response = new ResponseModel();

        if (request == null || request.getMetaData() == null || request.getMetaData().getCattleIntimationGenId() == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Invalid request context parameters: cattleIntimationGenId is missing.");
            return response;
        }

        Long intimationId = request.getMetaData().getCattleIntimationGenId();

        String actor = request.getMetaData().getUpdatedBy() != null
                ? request.getMetaData().getUpdatedBy()
                : request.getMetaData().getCreatedBy();

   
        //  FETCH INTIMATION DETAILS
        CattleIntimationDetails intimation = cattleIntimationDetailsRepo
                .findById(intimationId)
                .orElseThrow(() -> new RuntimeException("Invalid cattleIntimationGenId"));

        if (intimation.getCurrentStatus() != null 
        	    && intimation.getCurrentStatus() < CommonConstants.STATUS_CATTLE_INCIDENT_UPLOADED
        	    && intimation.getCurrentStatus() != CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED) {

        	    intimation.setCurrentStatus(CommonConstants.STATUS_CATTLE_INCIDENT_UPLOADED);
        	    intimation.setUpdatedBy(actor);
        	    intimation.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
        	    cattleIntimationDetailsRepo.save(intimation);
        	}

        // SAVE INCIDENT
        MarineIncidentDetails entity = marineIncidentRepo
                .findByCattleIntimationGenId(intimationId)
                .orElse(new MarineIncidentDetails());
        BeanUtils.copyProperties(request, entity,
                "invoices",
                "ewayBills",
                "grLrItems",
                "metaData");
        entity.setCattleIntimationGenId(intimationId);
        // Read from Intimation instead of Request
        entity.setCompanyGenId(intimation.getCompanyGenId());
        entity.setReferenceNo(intimation.getReferenceNo());
        entity.setSource(intimation.getSource());
        entity.setFormVersion(intimation.getFormVersion());

        if (entity.getMarineIncidentGenId() == null) {
            entity.setCreatedBy(actor);
            entity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            // Optional
            entity.setCurrentStatus(201);
        } else {
            entity.setUpdatedBy(actor);
            entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
        }
        marineIncidentRepo.save(entity);
        
        // SAVE INVOICE

        invoiceRepo.deleteByCattleIntimationGenId(intimationId);
        if (request.getInvoices() != null) {
            for (MarineInvoiceItemModel model : request.getInvoices()) {
                MarineInvoiceItem item = new MarineInvoiceItem();
                BeanUtils.copyProperties(model, item);
                item.setRowId(model.getId());
                item.setCattleIntimationGenId(intimationId);
                invoiceRepo.save(item);
            }
        }

        // SAVE EWAY BILL
        ewayBillRepo.deleteByCattleIntimationGenId(intimationId);
        if (request.getEwayBills() != null) {
            for (MarineEWayBillItemModel model : request.getEwayBills()) {
                MarineEWayBillItem item = new MarineEWayBillItem();
                BeanUtils.copyProperties(model, item);
                item.setRowId(model.getId());
                item.setCattleIntimationGenId(intimationId);
                ewayBillRepo.save(item);
            }
        }

        // SAVE GR/LR

        grLrRepo.deleteByCattleIntimationGenId(intimationId);
        if (request.getGrLrItems() != null) {
            for (MarineGrLrItemModel model : request.getGrLrItems()) {
                MarineGrLrItem item = new MarineGrLrItem();
                BeanUtils.copyProperties(model, item);
                item.setRowId(model.getId());
                item.setCattleIntimationGenId(intimationId);
                grLrRepo.save(item);
            }
        }

        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Marine Cargo claim metrics captured completely.");
        response.setData(request);

        return response;
    }

    @Override
    public ResponseModel getMarineIncidentDetails(Long cattleIntimationGenId) {
        ResponseModel response = new ResponseModel();
        
        Optional<MarineIncidentDetails> entityOpt = marineIncidentRepo.findByCattleIntimationGenId(cattleIntimationGenId);
        if (entityOpt.isEmpty()) {
            response.setHttpStatus(HttpStatus.NO_CONTENT);
            response.setMessage("No active claim data profile indexed for the specific intimation token identifier.");
            return response;
        }

        MarineIncidentDetails entity = entityOpt.get();
        MarineIncidentFullRequestModel model = new MarineIncidentFullRequestModel();
        BeanUtils.copyProperties(entity, model);

        // Map Metadata Back to Context Block
        MarineMetaDataModel meta = new MarineMetaDataModel();
        meta.setCattleIntimationGenId(entity.getCattleIntimationGenId());
        meta.setReferenceNo(entity.getReferenceNo());
        meta.setCompanyGenId(entity.getCompanyGenId());
        meta.setSource(entity.getSource());
        meta.setFormVersion(entity.getFormVersion());
        meta.setCreatedBy(entity.getCreatedBy());
        meta.setUpdatedBy(entity.getUpdatedBy());
        model.setMetaData(meta);

        // Fetch Child List Collections
        List<MarineInvoiceItemModel> invoices = new ArrayList<>();
        for (MarineInvoiceItem item : invoiceRepo.findByCattleIntimationGenId(cattleIntimationGenId)) {
            MarineInvoiceItemModel m = new MarineInvoiceItemModel();
            BeanUtils.copyProperties(item, m);
            m.setId(item.getRowId());
            invoices.add(m);
        }
        model.setInvoices(invoices);

        List<MarineEWayBillItemModel> ewayBills = new ArrayList<>();
        for (MarineEWayBillItem item : ewayBillRepo.findByCattleIntimationGenId(cattleIntimationGenId)) {
            MarineEWayBillItemModel m = new MarineEWayBillItemModel();
            BeanUtils.copyProperties(item, m);
            m.setId(item.getRowId());
            ewayBills.add(m);
        }
        model.setEwayBills(ewayBills);

        List<MarineGrLrItemModel> grLrs = new ArrayList<>();
        for (MarineGrLrItem item : grLrRepo.findByCattleIntimationGenId(cattleIntimationGenId)) {
            MarineGrLrItemModel m = new MarineGrLrItemModel();
            BeanUtils.copyProperties(item, m);
            m.setId(item.getRowId());
            grLrs.add(m);
        }
        model.setGrLrItems(grLrs);

        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Execution processed successfully.");
        response.setData(model);
        return response;
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveMarinePolicyDetails(MarinePolicyApiRequestModel request) {
        ResponseModel response = new ResponseModel();
        try {
           
            if (request == null || request.getMetadata() == null || request.getMetadata().getCattleIntimationGenId() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid request context parameters: cattleIntimationGenId is missing.");
                return response;
            }

            Long marineIntimationId = request.getMetadata().getCattleIntimationGenId();
            
            String actor = (request.getMetadata().getCompanyGenId() != null && !request.getMetadata().getCompanyGenId().isEmpty())
                    ? request.getMetadata().getCompanyGenId()
                    : "SYSTEM_ACTOR";

            
            CattleIntimationDetails intimation = cattleIntimationDetailsRepo
                    .findById(marineIntimationId)
                    .orElseThrow(() -> new RuntimeException("Invalid context error: cattleIntimationGenId token not found."));

            // Advance workflow master lifecycle status dynamically if needed
            if (intimation.getCurrentStatus() != null 
            	    && intimation.getCurrentStatus() < CommonConstants.POLICY_DETAILS_FILLED
            	    && intimation.getCurrentStatus() != CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED) {

            	    intimation.setCurrentStatus(CommonConstants.POLICY_DETAILS_FILLED);
            	    intimation.setUpdatedBy(actor);
            	    intimation.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
            	    cattleIntimationDetailsRepo.save(intimation);
            	}

            
            MarineAboutPolicy entity = marineAboutPolicyRepo.findByCattleIntimationGenId(marineIntimationId)
                    .orElse(new MarineAboutPolicy());

            MarinePolicyApiRequestModel.PolicyData data = request.getData();

            if (data != null) {
                if (data.getHeaderSection() != null) {
                    BeanUtils.copyProperties(data.getHeaderSection(), entity);
                }
                if (data.getInsurancePolicyParticulars() != null) {
                    BeanUtils.copyProperties(data.getInsurancePolicyParticulars(), entity);
                }
                if (data.getSubjectMatterDetails() != null) {
                    BeanUtils.copyProperties(data.getSubjectMatterDetails(), entity);
                }
                if (data.getCoverageAndClauses() != null) {
                    BeanUtils.copyProperties(data.getCoverageAndClauses(), entity);
                }
                if (data.getLocationOfProperty() != null) {
                    BeanUtils.copyProperties(data.getLocationOfProperty(), entity);
                    entity.setMapImageBase64(data.getLocationOfProperty().getMapImageBase64());
                }
                entity.setPolicyCheckedStatement(data.getPolicyCheckedStatement());
                entity.setSecurityArrangementStatement(data.getSecurityArrangementStatement());

                // Map UI checkbox matrix indicator strings cleanly to entity database boolean states
                var ipCb = data.getInsurancePolicyParticularsCheckboxes();
                entity.setCheckPolicyType(ipCb != null && "tick".equalsIgnoreCase(ipCb.get("A")));
                entity.setCheckPolicyPeriod(ipCb != null && "tick".equalsIgnoreCase(ipCb.get("B")));
                entity.setCheckTotalSumInsured(ipCb != null && "tick".equalsIgnoreCase(ipCb.get("C")));
                entity.setCheckLimitPerTransit(ipCb != null && "tick".equalsIgnoreCase(ipCb.get("D")));
                entity.setCheckLimitPerLocation(ipCb != null && "tick".equalsIgnoreCase(ipCb.get("E")));

                var smCb = data.getSubjectMatterCheckboxes();
                entity.setCheckDeclarationDoc(smCb != null && "tick".equalsIgnoreCase(smCb.get("2.1A")));
                entity.setCheckNatureOfGoods(smCb != null && "tick".equalsIgnoreCase(smCb.get("2.1B")));
                entity.setCheckValueOfGoods(smCb != null && "tick".equalsIgnoreCase(smCb.get("2.1C")));
                entity.setCheckIdentificationMark(smCb != null && "tick".equalsIgnoreCase(smCb.get("2.1D")));
                entity.setCheckOtherDetails(smCb != null && "tick".equalsIgnoreCase(smCb.get("2.1E")));

                var cCb = data.getCoverageCheckboxes();
                entity.setCheckInlandClauses(cCb != null && "tick".equalsIgnoreCase(cCb.get("2.2A")));
                entity.setCheckInternationalClauses(cCb != null && "tick".equalsIgnoreCase(cCb.get("2.2B")));
                entity.setCheckWarrantiesAddons(cCb != null && "tick".equalsIgnoreCase(cCb.get("2.2C")));
                entity.setCheckExcessClause(cCb != null && "tick".equalsIgnoreCase(cCb.get("2.2D")));
            }

            // Sync structural identifiers directly from master intimation context records
            entity.setCattleIntimationGenId(marineIntimationId);
            entity.setReferenceNo(intimation.getReferenceNo());
            entity.setCompanyGenId(intimation.getCompanyGenId());
            entity.setFormVersion(intimation.getFormVersion());
            entity.setTotalCheckboxes(request.getMetadata().getTotalCheckboxes());

            if (entity.getMarinePolicyGenId() == null) {
                entity.setCreatedBy(actor);
                entity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            } else {
                entity.setUpdatedBy(actor);
                entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
            }

            // Save target entity down to schema repository mapping
            marineAboutPolicyRepo.save(entity);

            response.setData(request);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Marine cargo policy details saved successfully.");

        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed saving policy details: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getMarinePolicyDetails(Long cattleIntimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            MarineAboutPolicy entity = marineAboutPolicyRepo.findByCattleIntimationGenId(cattleIntimationGenId).orElse(null);
            if (entity == null) {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No compiled policy profile exists for this intimation reference.");
                return response;
            }

            MarinePolicyApiRequestModel model = new MarinePolicyApiRequestModel();
            MarinePolicyApiRequestModel.PolicyData data = new MarinePolicyApiRequestModel.PolicyData();

            
            data.setHeaderSection(new MarinePolicyApiRequestModel.HeaderSection());
            BeanUtils.copyProperties(entity, data.getHeaderSection());

            data.setInsurancePolicyParticulars(new MarinePolicyApiRequestModel.InsuranceParticulars());
            BeanUtils.copyProperties(entity, data.getInsurancePolicyParticulars());

            data.setSubjectMatterDetails(new MarinePolicyApiRequestModel.SubjectMatter());
            BeanUtils.copyProperties(entity, data.getSubjectMatterDetails());

            data.setCoverageAndClauses(new MarinePolicyApiRequestModel.CoverageClauses());
            BeanUtils.copyProperties(entity, data.getCoverageAndClauses());

            data.setLocationOfProperty(new MarinePolicyApiRequestModel.LocationProperty());
            BeanUtils.copyProperties(entity, data.getLocationOfProperty());
            data.getLocationOfProperty().setMapImageBase64(entity.getMapImageBase64());
            data.setPolicyCheckedStatement(entity.getPolicyCheckedStatement());
            data.setSecurityArrangementStatement(entity.getSecurityArrangementStatement());

           
            Map<String, String> cb1 = new HashMap<>();
            cb1.put("A", Boolean.TRUE.equals(entity.getCheckPolicyType()) ? "tick" : "blank");
            cb1.put("B", Boolean.TRUE.equals(entity.getCheckPolicyPeriod()) ? "tick" : "blank");
            cb1.put("C", Boolean.TRUE.equals(entity.getCheckTotalSumInsured()) ? "tick" : "blank");
            cb1.put("D", Boolean.TRUE.equals(entity.getCheckLimitPerTransit()) ? "tick" : "blank"); 
            cb1.put("E", Boolean.TRUE.equals(entity.getCheckLimitPerLocation()) ? "tick" : "blank");
            data.setInsurancePolicyParticularsCheckboxes(cb1);

            Map<String, String> cb2 = new HashMap<>();
            cb2.put("2.1A", Boolean.TRUE.equals(entity.getCheckDeclarationDoc()) ? "tick" : "blank");
            cb2.put("2.1B", Boolean.TRUE.equals(entity.getCheckNatureOfGoods()) ? "tick" : "blank");
            cb2.put("2.1C", Boolean.TRUE.equals(entity.getCheckValueOfGoods()) ? "tick" : "blank");
            cb2.put("2.1D", Boolean.TRUE.equals(entity.getCheckIdentificationMark()) ? "tick" : "blank");
            cb2.put("2.1E", Boolean.TRUE.equals(entity.getCheckOtherDetails()) ? "tick" : "blank");
            data.setSubjectMatterCheckboxes(cb2);

            Map<String, String> cb3 = new HashMap<>();
            cb3.put("2.2A", Boolean.TRUE.equals(entity.getCheckInlandClauses()) ? "tick" : "blank");
            cb3.put("2.2B", Boolean.TRUE.equals(entity.getCheckInternationalClauses()) ? "tick" : "blank");
            cb3.put("2.2C", Boolean.TRUE.equals(entity.getCheckWarrantiesAddons()) ? "tick" : "blank");
            cb3.put("2.2D", Boolean.TRUE.equals(entity.getCheckExcessClause()) ? "tick" : "blank");
            data.setCoverageCheckboxes(cb3);

            model.setData(data);

            
            MarinePolicyApiRequestModel.PolicyMetadata meta = new MarinePolicyApiRequestModel.PolicyMetadata();
            BeanUtils.copyProperties(entity, meta);
            model.setMetadata(meta);

            response.setData(model);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Marine policy metrics retrieved successfully.");
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed loading profile model: " + e.getLocalizedMessage());
        }
        return response;
    }
    
    
 // ── JIR MODULE WORKFLOW SAVING LOGIC (POST) ──
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveMarineJirDetails(MarineJirFullRequestModel request) {
        ResponseModel response = new ResponseModel();
        try {
            // Validate incoming payload parameters bounds
            if (request == null || request.getMetaData() == null || request.getMetaData().getCattleIntimationGenId() == null) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid request context parameters: cattleIntimationGenId is missing.");
                return response;
            }

            Long intimationId = request.getMetaData().getCattleIntimationGenId();
            String actor = (request.getMetaData().getUpdatedBy() != null && !request.getMetaData().getUpdatedBy().isEmpty())
                    ? request.getMetaData().getUpdatedBy()
                    : request.getMetaData().getCreatedBy();

            // Fetch and evaluate workflow lifecycle status
            CattleIntimationDetails intimation = cattleIntimationDetailsRepo.findById(intimationId)
                    .orElseThrow(() -> new RuntimeException("Validation Exception: Target intimation mapping token does not exist."));

         // Progresses status to 36 naturally if it's coming from 35 or lower
            if (intimation.getCurrentStatus() != null 
            	    && intimation.getCurrentStatus() < CommonConstants.STATUS_MARINE_JIR_UPLOADED
            	    && intimation.getCurrentStatus() != CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED) {

            	    intimation.setCurrentStatus(CommonConstants.STATUS_MARINE_JIR_UPLOADED);
            	    intimation.setUpdatedBy(actor);
            	    intimation.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
            	    cattleIntimationDetailsRepo.save(intimation);
            	}

            // Upsert Master JIR Document details record
            MarineJirDetails entity = marineJirDetailsRepo.findByCattleIntimationGenId(intimationId)
                    .orElse(new MarineJirDetails());

            BeanUtils.copyProperties(request, entity, "invoices", "metaData");

            entity.setCattleIntimationGenId(intimationId);
            entity.setCompanyGenId(intimation.getCompanyGenId());
            entity.setReferenceNo(intimation.getReferenceNo());
            entity.setSource(request.getMetaData().getSource());
            entity.setFormVersion(request.getMetaData().getFormVersion());

            if (entity.getId() == null) {
                entity.setCreatedBy(actor);
                entity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
                entity.setCurrentStatus(201);
            } else {
                entity.setUpdatedBy(actor);
                entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
            }
            marineJirDetailsRepo.save(entity);

            // Re-index child grid item collection array rows
            marineJirInvoiceItemRepo.deleteByCattleIntimationGenId(intimationId);
            
            if (request.getInvoices() != null) {
                for (MarineJirInvoiceItemModel model : request.getInvoices()) {
                    MarineJirInvoiceItem item = new MarineJirInvoiceItem();
                    BeanUtils.copyProperties(model, item, "id"); 
                    item.setCattleIntimationGenId(intimationId);
                    marineJirInvoiceItemRepo.save(item);
                }
            }

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Marine Joint Inspection Report (JIR) analytics captured successfully.");
            response.setData(request);

        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed saving JIR details: " + e.getLocalizedMessage());
        }
        return response;
    }
    

    // ── JIR MODULE WORKFLOW FETCHING LOGIC (GET) ──
    @Override
    public ResponseModel getMarineJirDetails(Long cattleIntimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid request context parameters: cattleIntimationGenId is missing.");
                return response;
            }

            Optional<MarineJirDetails> entityOpt = marineJirDetailsRepo.findByCattleIntimationGenId(cattleIntimationGenId);
            if (entityOpt.isEmpty()) {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No active Joint Inspection Report (JIR) file profiles indexed under this context identifier.");
                return response;
            }

            MarineJirDetails entity = entityOpt.get();
            MarineJirFullRequestModel model = new MarineJirFullRequestModel();
            BeanUtils.copyProperties(entity, model);

            // Reconstruct Metadata wrapper block properties
            MarineMetaDataModel meta = new MarineMetaDataModel();
            meta.setCattleIntimationGenId(entity.getCattleIntimationGenId());
            meta.setReferenceNo(entity.getReferenceNo());
            meta.setCompanyGenId(entity.getCompanyGenId());
            meta.setSource(entity.getSource());
            meta.setFormVersion(entity.getFormVersion());
            meta.setCreatedBy(entity.getCreatedBy());
            meta.setUpdatedBy(entity.getUpdatedBy());
            model.setMetaData(meta);

            // Rehydrate and append data grid table items array
            List<MarineJirInvoiceItemModel> invoiceModels = new ArrayList<>();
            for (MarineJirInvoiceItem item : marineJirInvoiceItemRepo.findByCattleIntimationGenId(cattleIntimationGenId)) {
                MarineJirInvoiceItemModel itemModel = new MarineJirInvoiceItemModel();
                BeanUtils.copyProperties(item, itemModel);
                invoiceModels.add(itemModel);
            }
            model.setInvoices(invoiceModels);

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Execution processed successfully.");
            response.setData(model);

        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed retrieving JIR details: " + e.getLocalizedMessage());
        }
        return response;
    }
    
    
    
    //replica
    
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel createTempReplica(ReplicateMarineRequestModel request) {
        String method = "createTempReplica";
        ResponseModel response = new ResponseModel();

        if (request == null
                || request.getCattleIntimationGenId() == null
                || request.getCreatedBy() == null
                || request.getCreatedBy().trim().isEmpty()) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Invalid parameter -- [cattleIntimationGenId, createdBy]");
            return response;
        }

        Long parentId = request.getCattleIntimationGenId();
        String actor = request.getCreatedBy();

        log.info("Executing {} for parent CattleIntimationGenId: {} by user: {}", method, parentId, actor);

        try {
            // 1. Fetch parent intimation details
            CattleIntimationDetails parentMaster = cattleIntimationDetailsRepo.findById(parentId)
                    .orElseThrow(() -> new RuntimeException("Parent CattleIntimationDetails not found for ID: " + parentId));

            // 2. Count existing temp replicas to determine sequence (e.g., 0 existing -> TEMP1, 1 existing -> TEMP2, etc.)
            // Check limit
            int activeCount = referenceCattleIntimationDetailsRepo
                    .countByParentCattleIntimationGenIdAndCurrentStatusAndProductType(
                            parentId,
                            CommonConstants.TEMP_REFERENCE_ACTIVE,
                            "MARINE"
                    );
            if (activeCount >= 3) {
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Maximum 3 active temporary references are allowed.");
                return response;
            }
            // Use total count for numbering
            int totalCount =
                    referenceCattleIntimationDetailsRepo
                            .countByParentCattleIntimationGenIdAndProductType(
                                    parentId,
                                    "MARINE"
                            );

            int nextSequence = totalCount + 1;

            // Generate format: TEMP1-SM0012/ATLS/2026-27/0119, TEMP2-SM0012/ATLS/2026-27/0119
            String tempRefNo = "TEMP" + nextSequence + "-" + parentMaster.getReferenceNo();

            // 3. Create and populate the Reference Entity with ALL fields
            ReferenceCattleIntimationDetails tempEntity = new ReferenceCattleIntimationDetails();
            
            // Copy all matching business fields from parent master
            BeanUtils.copyProperties(parentMaster, tempEntity, "cattleIntimationGenId", "latestTempRefId");

            // Set Reference-specific identifiers
            tempEntity.setParentCattleIntimationGenId(parentId);
            tempEntity.setTempReferenceNo(tempRefNo);
            tempEntity.setCreatedBy(actor);
            tempEntity.setProductType("MARINE");
            tempEntity.setCurrentStatus(CommonConstants.TEMP_REFERENCE_ACTIVE);
            tempEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            tempEntity.setUpdatedBy(null);
            tempEntity.setUpdatedDtm(null);

            // Save into reference table
            ReferenceCattleIntimationDetails savedTempEntity = referenceCattleIntimationDetailsRepo.save(tempEntity);

            // 4. Update latest_temp_ref_id pointer in main table
            parentMaster.setLatestTempRefId(savedTempEntity.getTempRefGenId());
            cattleIntimationDetailsRepo.save(parentMaster);

            // 5. Build Response
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("tempRefGenId", savedTempEntity.getTempRefGenId());
            responseData.put("parentCattleIntimationGenId", savedTempEntity.getParentCattleIntimationGenId());
            responseData.put("tempReferenceNo", savedTempEntity.getTempReferenceNo());

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Temporary Reference Created Successfully");
            response.setData(responseData);

            log.info("Temp replica generated successfully. Temp Ref ID: {}, Temp Ref No: {}", 
                    savedTempEntity.getTempRefGenId(), tempRefNo);

        } catch (Exception e) {
            log.error("Error creating temporary replica for parent ID: {}. Error: {}", parentId, e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to create temporary reference: " + e.getLocalizedMessage());
        }

        return response;
    }
    
    @Override
    public ResponseModel getTempReplicasByParentId(Long parentCattleIntimationGenId) {
        String method = "getTempReplicasByParentId";
        ResponseModel response = new ResponseModel();

        if (parentCattleIntimationGenId == null || parentCattleIntimationGenId == 0L) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Invalid parameter -- parentCattleIntimationGenId");
            return response;
        }

        try {
            log.info("Fetching temporary replicas for parent ID: {} | Method: {}", parentCattleIntimationGenId, method);
            
            List<ReferenceCattleIntimationDetails> entityList =
                    referenceCattleIntimationDetailsRepo
                            .findByParentCattleIntimationGenIdAndCurrentStatusAndProductType(
                                    parentCattleIntimationGenId,
                                    CommonConstants.TEMP_REFERENCE_ACTIVE,
                                    "MARINE"
                            );

            if (entityList != null && !entityList.isEmpty()) {
                List<TempReplicaListItemModel> resultList = entityList.stream().map(entity -> {
                    TempReplicaListItemModel item = new TempReplicaListItemModel();
                    item.setTempRefGenId(entity.getTempRefGenId());
                    item.setParentCattleIntimationGenId(entity.getParentCattleIntimationGenId());
                    item.setTempReferenceNo(entity.getTempReferenceNo());
                    item.setCreatedBy(entity.getCreatedBy());
                    item.setCreatedDtm(entity.getCreatedDtm());
                    return item;
                }).collect(Collectors.toList());

                response.setHttpStatus(HttpStatus.OK);
                response.setMessage("Data fetched successfully");
                response.setData(resultList);

                log.info("Successfully fetched {} temporary reference records for parent ID: {}", 
                        resultList.size(), parentCattleIntimationGenId);
            } else {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No temporary references found for parent ID: " + parentCattleIntimationGenId);
            }

        } catch (Exception e) {
            log.error("An error occurred while fetching temporary references for parent ID: {}. Error: {}", 
                    parentCattleIntimationGenId, e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to fetch temporary references: " + e.getLocalizedMessage());
        }

        return response;
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel replicateMarineRequest(ReplicateMarineRequestModel request) {
        String method = "replicateMarineRequest";
        ResponseModel response = new ResponseModel();

        if (request == null
                || request.getCattleIntimationGenId() == null
                || request.getCreatedBy() == null
                || request.getCreatedBy().trim().isEmpty()
                || request.getTempRefGenId() == null) {

            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage(
                    "cattleIntimationGenId, createdBy and tempRefGenId are required."
            );
            return response;
        }
        Long sourceId = request.getCattleIntimationGenId();
        String createdBy = request.getCreatedBy();

        log.info("Executing replication for source ID: {} by user: {}", sourceId, createdBy);

        try {
        	// Validate Marine temporary reference before cloning
        	ReferenceCattleIntimationDetails tempReference =
        	        referenceCattleIntimationDetailsRepo
        	                .findByTempRefGenIdAndParentCattleIntimationGenIdAndProductTypeAndCurrentStatus(
        	                        request.getTempRefGenId(),
        	                        sourceId,
        	                        "MARINE",
        	                        CommonConstants.TEMP_REFERENCE_ACTIVE
        	                )
        	                .orElseThrow(() ->
        	                        new RuntimeException(
        	                                "Invalid, already used, or non-Marine temporary reference."
        	                        )
        	                );
            // 1. Master Record & Reference No
        	CattleIntimationDetails newMaster = cloneMaster(sourceId,createdBy,request.getIntimation());
            Long newCattleIntimationGenId = newMaster.getCattleIntimationGenId();

            // 2. JIR Module & Sub-grids
            cloneJir(sourceId, newCattleIntimationGenId, createdBy);
            cloneJirInvoices(sourceId, newCattleIntimationGenId);
            cloneIncident(sourceId, newCattleIntimationGenId, createdBy);
            cloneInvoice(sourceId, newCattleIntimationGenId);
            cloneEwayBill(sourceId, newCattleIntimationGenId);
            cloneGrLr(sourceId, newCattleIntimationGenId);

            // 3. Preliminary Stage (4 Sub-tabs)
            cloneAboutClaim(sourceId, newCattleIntimationGenId);
            clonePolicy(sourceId, newCattleIntimationGenId, createdBy);
            cloneAboutLoss(sourceId, newCattleIntimationGenId);
            cloneCommunication(sourceId, newCattleIntimationGenId);

            // 4. Assessment Stage
            cloneAssessment(sourceId, newCattleIntimationGenId, createdBy);
            cloneAssessmentSheet(sourceId, newCattleIntimationGenId, createdBy);

            // 5. Conclusion Stage
            cloneConclusion(sourceId, newCattleIntimationGenId, createdBy);

            // 6. Annexure Stage
            cloneAnnexure(sourceId, newCattleIntimationGenId, createdBy);
            
            // 7. Mark temporary reference as USED
         // Mark validated Marine temporary reference as USED
            tempReference.setCurrentStatus(CommonConstants.TEMP_REFERENCE_USED);
            tempReference.setUpdatedBy(createdBy);
            tempReference.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));

            referenceCattleIntimationDetailsRepo.save(tempReference);

            // Build Response
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("newCattleIntimationGenId", newCattleIntimationGenId);
            responseData.put("referenceNo", newMaster.getReferenceNo());

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Marine Request Replicated Successfully");
            response.setData(responseData);

        } catch (Exception e) {
            log.error("Replication error for source ID: {}. Rolling back. Error: {}", sourceId, e.getMessage(), e);
            throw e; // Triggers @Transactional rollback across all tables
        }

        return response;
    }
    
    
    private String generateMarineReferenceNo(CattleIntimationDetails sourceEntity, String actor) {
        String methodName = "generateMarineReferenceNo";
        String referenceNo = "";
        try {
            log.info("Generating ReferenceNo for CompanyGenId: {} | Method Name: {} | Class: {}",
                    sourceEntity.getCompanyGenId(), methodName, this.getClass().getName());

            // Financial year logic (April to March)
            LocalDate today = LocalDate.now();
            int startYear;
            int endYear;

            if (today.getMonthValue() >= 4) {
                // April to December
                startYear = today.getYear();
                endYear = today.getYear() + 1;
            } else {
                // January to March
                startYear = today.getYear() - 1;
                endYear = today.getYear();
            }

            String financialYear = startYear + "-" + String.format("%02d", endYear % 100);

            // Fetch counter by CompanyGenId
            ReferenceNoCounter referenceNoCounter = referenceNoCounterRepo.findByCreatedBy(sourceEntity.getCompanyGenId());

            if (referenceNoCounter != null) {
                int currentYear = Calendar.getInstance().get(Calendar.YEAR);
                String dateStr = currentYear + "-03-31 23:59:59";
                Timestamp march31EndTimestamp = Timestamp.valueOf(dateStr);
                Timestamp updatedDtm = referenceNoCounter.getUpdatedDtm();
                Timestamp currentTimestamp = new Timestamp(System.currentTimeMillis());

                // Reset counter on new financial year boundary
                if (updatedDtm != null && !updatedDtm.after(march31EndTimestamp) && currentTimestamp.after(march31EndTimestamp)) {
                    referenceNoCounter.setCounter(1);
                } else {
                    referenceNoCounter.setCounter(referenceNoCounter.getCounter() + 1);
                }

                // Format: code/abbreviation/financial year/counter
                referenceNo = referenceNoCounter.getRegCode() + "/" 
                            + referenceNoCounter.getRegAbbreviation() + "/"
                            + financialYear + "/0" 
                            + referenceNoCounter.getCounter();

                referenceNoCounter.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
                referenceNoCounter.setUpdatedBy(actor);
                referenceNoCounterRepo.save(referenceNoCounter);

                log.info("ReferenceNoCounter updated successfully for RefNo: {} | Method Name: {} | Class: {}",
                        referenceNo, methodName, this.getClass().getName());

            } else {
                log.error("No ReferenceNoCounter found in db for CompanyGenId: {} | Method Name: {} | Class: {}",
                        sourceEntity.getCompanyGenId(), methodName, this.getClass().getName());
                throw new RuntimeException("ReferenceNoCounter configuration missing for CompanyGenId: " + sourceEntity.getCompanyGenId());
            }

        } catch (Exception e) {
            log.error("An error occurred while generating ReferenceNo: {} | Method Name: {} | Class: {}",
                    e.getMessage(), methodName, this.getClass().getName(), e);
            throw e;
        }
        return referenceNo;
    }
    
     // =========================================================================
    // REPLICATION HELPER METHODS
    // =========================================================================
    
    private CattleIntimationDetails cloneMaster(Long sourceId, String createdBy, CattleIntimationDetails editedIntimation) {
        CattleIntimationDetails source = cattleIntimationDetailsRepo.findById(sourceId)
                .orElseThrow(() -> new RuntimeException("Source CattleIntimationDetails record not found for ID: " + sourceId));

        CattleIntimationDetails newEntity = new CattleIntimationDetails();
        BeanUtils.copyProperties(source, newEntity,
                "cattleIntimationGenId", "referenceNo", "createdBy", "createdDtm", "updatedBy", "updatedDtm");

        // Generate new Reference Number using the adapted logic
        String newRefNo = generateMarineReferenceNo(source, createdBy);
        newEntity.setReferenceNo(newRefNo);

        // Initial audit fields
        newEntity.setCreatedBy(createdBy);
        newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
        newEntity.setUpdatedBy(null);
        newEntity.setUpdatedDtm(null);

        // Set replicated request status
        newEntity.setCurrentStatus(CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED);
        
        // Override master/intimation fields with edited values from UI
        if (editedIntimation != null) {
        	BeanUtils.copyProperties(editedIntimation,newEntity,
                    "cattleIntimationGenId",
                    "referenceNo",
                    "createdBy",
                    "createdDtm",
                    "updatedBy",
                    "updatedDtm",
                    "companyGenId",
                    "currentStatus",
                    "latestTempRefId"
            );
            // Preserve generated values
            newEntity.setReferenceNo(newRefNo);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);
            newEntity.setCurrentStatus(CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED);
        }

        return cattleIntimationDetailsRepo.save(newEntity);
    }

    private void cloneIncident(Long sourceId, Long newId, String createdBy) {
        marineIncidentRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            MarineIncidentDetails newEntity = new MarineIncidentDetails();
            BeanUtils.copyProperties(source, newEntity,
                    "marineIncidentGenId", "cattleIntimationGenId", "createdBy", "createdDtm", "updatedBy", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);

            marineIncidentRepo.save(newEntity);
        });
    }

    private void cloneInvoice(Long sourceId, Long newId) {
        List<MarineInvoiceItem> sourceItems = invoiceRepo.findByCattleIntimationGenId(sourceId);
        if (sourceItems != null && !sourceItems.isEmpty()) {
            for (MarineInvoiceItem item : sourceItems) {
                MarineInvoiceItem newItem = new MarineInvoiceItem();
                BeanUtils.copyProperties(item, newItem, "id", "rowId", "cattleIntimationGenId");
                newItem.setCattleIntimationGenId(newId);
                newItem.setRowId(item.getRowId());
                invoiceRepo.save(newItem);
            }
        }
    }

    private void cloneEwayBill(Long sourceId, Long newId) {
        List<MarineEWayBillItem> sourceItems = ewayBillRepo.findByCattleIntimationGenId(sourceId);
        if (sourceItems != null && !sourceItems.isEmpty()) {
            for (MarineEWayBillItem item : sourceItems) {
                MarineEWayBillItem newItem = new MarineEWayBillItem();
                BeanUtils.copyProperties(item, newItem, "id", "rowId", "cattleIntimationGenId");
                newItem.setCattleIntimationGenId(newId);
                newItem.setRowId(item.getRowId());
                ewayBillRepo.save(newItem);
            }
        }
    }

    private void cloneGrLr(Long sourceId, Long newId) {
        List<MarineGrLrItem> sourceItems = grLrRepo.findByCattleIntimationGenId(sourceId);
        if (sourceItems != null && !sourceItems.isEmpty()) {
            for (MarineGrLrItem item : sourceItems) {
                MarineGrLrItem newItem = new MarineGrLrItem();
                BeanUtils.copyProperties(item, newItem, "id", "rowId", "cattleIntimationGenId");
                newItem.setCattleIntimationGenId(newId);
                newItem.setRowId(item.getRowId());
                grLrRepo.save(newItem);
            }
        }
    }

    private void clonePolicy(Long sourceId, Long newId, String createdBy) {
        marineAboutPolicyRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            MarineAboutPolicy newEntity = new MarineAboutPolicy();
            BeanUtils.copyProperties(source, newEntity,
                    "marinePolicyGenId", "cattleIntimationGenId", "createdBy", "createdDtm", "updatedBy", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);

            marineAboutPolicyRepo.save(newEntity);
        });
    }

    private void cloneJir(Long sourceId, Long newId, String createdBy) {
        marineJirDetailsRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            MarineJirDetails newEntity = new MarineJirDetails();
            BeanUtils.copyProperties(source, newEntity,
                    "id", "cattleIntimationGenId", "createdBy", "createdDtm", "updatedBy", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);

            marineJirDetailsRepo.save(newEntity);
        });
    }

    private void cloneJirInvoices(Long sourceId, Long newId) {
        List<MarineJirInvoiceItem> sourceItems = marineJirInvoiceItemRepo.findByCattleIntimationGenId(sourceId);
        if (sourceItems != null && !sourceItems.isEmpty()) {
            for (MarineJirInvoiceItem item : sourceItems) {
                MarineJirInvoiceItem newItem = new MarineJirInvoiceItem();
                BeanUtils.copyProperties(item, newItem, "id", "cattleIntimationGenId");
                newItem.setCattleIntimationGenId(newId);
                marineJirInvoiceItemRepo.save(newItem);
            }
        }
    }

    private void cloneAssessment(Long sourceId, Long newId, String createdBy) {
        marineAssessmentDetailsRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            MarineAssessment newEntity = new MarineAssessment();
            BeanUtils.copyProperties(source, newEntity,
                    "marineAssementGenId", "cattleIntimationGenId", "createdBy", "createdDtm", "updatedBy", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);

            marineAssessmentDetailsRepo.save(newEntity);
        });
    }

    private void cloneAssessmentSheet(Long sourceId, Long newId, String createdBy) {
        MarineAssessmentSheet source = marineAssessmentSheetRepo.findByCattleIntimationGenId(sourceId);
        if (source != null) {
            MarineAssessmentSheet newEntity = new MarineAssessmentSheet();
            BeanUtils.copyProperties(source, newEntity,
                    "id", "cattleIntimationGenId", "createdBy", "createdDtm", "updatedBy", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);

            marineAssessmentSheetRepo.save(newEntity);
        }
    }
    
    
    private void cloneAboutClaim(Long sourceId, Long newId) {
        aboutClaimRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            AboutClaim newEntity = new AboutClaim();
            BeanUtils.copyProperties(source, newEntity, 
                    "aboutClaimGenId", "cattleIntimationGenId", "createdDtm", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            aboutClaimRepo.save(newEntity);
        });
    }


    private void cloneAboutLoss(Long sourceId, Long newId) {
        aboutLossRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            AboutLoss newEntity = new AboutLoss();
            BeanUtils.copyProperties(source, newEntity, 
                    "aboutLossGenId", "cattleIntimationGenId", "createdDtm", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            aboutLossRepo.save(newEntity);
        });

        // Clone child LOR Requirements
        List<AboutLossLor> lorList = aboutLossLorRepo.findByCattleIntimationGenId(sourceId);
        if (lorList != null && !lorList.isEmpty()) {
            for (AboutLossLor item : lorList) {
                AboutLossLor newItem = new AboutLossLor();
                BeanUtils.copyProperties(item, newItem, "aboutLossLorGenId", "cattleIntimationGenId");
                newItem.setCattleIntimationGenId(newId);
                aboutLossLorRepo.save(newItem);
            }
        }
    }

    private void cloneCommunication(Long sourceId, Long newId) {
        marineCommunicationRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            MarineCommunication newEntity = new MarineCommunication();
            BeanUtils.copyProperties(source, newEntity, 
                    "communicationGenId", "cattleIntimationGenId", "createdDtm", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            marineCommunicationRepo.save(newEntity);
        });
    }
    
    
    private void cloneConclusion(Long sourceId, Long newId, String createdBy) {
        cattleConclusionRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            CattleConclusion newEntity = new CattleConclusion();
            BeanUtils.copyProperties(source, newEntity, 
                    "cattleConclusionGenId", "cattleIntimationGenId", "createdDtm", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);

            cattleConclusionRepo.save(newEntity);
        });
    }

    private void cloneAnnexure(Long sourceId, Long newId, String createdBy) {
        // 1. Annexure Cover Page
        annexureCoverPageRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            AnnexureCoverPage newEntity = new AnnexureCoverPage();
            BeanUtils.copyProperties(source, newEntity, 
                    "annexureCoverPageGenId", "cattleIntimationGenId", "createdDtm", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            annexureCoverPageRepo.save(newEntity);
        });

        // 2. Annexure Checklist
        CattleAnnexureChecklist checklist = cattleAnnexureChecklistRepo.findByCattleIntimationGenId(sourceId);
        if (checklist != null) {
            CattleAnnexureChecklist newChecklist = new CattleAnnexureChecklist();
            BeanUtils.copyProperties(checklist, newChecklist, 
                    "cattleAnnexureChecklistGenId", "cattleIntimationGenId", "createdDtm", "updatedDtm");

            newChecklist.setCattleIntimationGenId(newId);
            newChecklist.setCreatedBy(createdBy);
            newChecklist.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newChecklist.setUpdatedBy(null);
            newChecklist.setUpdatedDtm(null);

            cattleAnnexureChecklistRepo.save(newChecklist);
        }
    }
    
    //kishore end

@Override
@Transactional(rollbackFor = Exception.class)
public ResponseModel saveMarineAssessmentDetails(MarineAssessmentModel request) {
    ResponseModel response = new ResponseModel();

    try {

        Long cattleId =
            request.getMetaData().getCattleIntimationGenId();

        MarineAssessment entity =
            marineAssessmentDetailsRepo
                .findByCattleIntimationGenId(cattleId)
                .orElse(new MarineAssessment());

        entity.setCattleIntimationGenId(cattleId);
        entity.setCompanyGenId(request.getMetaData().getCompanyGenId());
        entity.setFormVersion(request.getMetaData().getFormVersion());
        entity.setReferenceNo(request.getMetaData().getReferenceNo());

        // ================= Left Side =================
        entity.setCost(request.getCost());
        entity.setInsurance(request.getInsurance());
        entity.setFreight(request.getFreight());
        entity.setCif(request.getCif());
        entity.setValueT(request.getValueT());

        entity.setCurrency(request.getCurrency());
        entity.setCurrencyValue(request.getCurrencyValue());
        entity.setValueInInr(request.getValueInInr());

        entity.setValuationBasis(request.getValuationBasis());
        entity.setValuationPercent(request.getValuationPercent());
        entity.setExcessPercent(request.getExcessPercent());
        entity.setExcessAmount(request.getExcessAmount());
        entity.setMinimumExcess(request.getMinimumExcess());

        // ================= Right Side =================
        entity.setGrossLoss(request.getGrossLoss());

        entity.setLossValuationBasis(request.getLossValuationBasis());
        entity.setLossValuationValue(request.getLossValuationValue());

        entity.setSalvageMethod(request.getSalvageMethod());
        entity.setSalvageValue(request.getSalvageValue());

        entity.setChargesMethod(request.getChargesMethod());
        entity.setCharges(request.getCharges());

        entity.setExcessBasis(request.getExcessBasis());
        entity.setExcessDeduction(request.getExcessDeduction());

        entity.setOtherDeductible(request.getOtherDeductible());
        entity.setOtherDeductibleValue(request.getOtherDeductibleValue());

        entity.setNetAssessment(request.getNetAssessment());

        if (entity.getMarineAssementGenId() != null) {
            // ── existing record → UPDATE ──
            entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
            entity.setUpdatedBy(
                request.getMetaData().getUpdatedBy() != null
                    ? request.getMetaData().getUpdatedBy()
                    : request.getMetaData().getCompanyGenId()
            );
        } else {
            // ── new record → INSERT ──
            entity.setCreatedBy(
                request.getMetaData().getCreatedBy() != null
                    ? request.getMetaData().getCreatedBy()
                    : request.getMetaData().getCompanyGenId()
            );
        }

        MarineAssessment savedEntity =
            marineAssessmentDetailsRepo.save(entity);

        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Marine Assessment saved successfully");
        response.setData(buildModel(savedEntity));  // ← savedEntity not request

    } catch (Exception e) {
        response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
        response.setMessage("Error : " + e.getLocalizedMessage());
    }

    return response;
}

@Override
public ResponseModel getMarineAssessmentDetails(Long cattleIntimationGenId) {
    ResponseModel response = new ResponseModel();

    try {

        MarineAssessment entity =
            marineAssessmentDetailsRepo
                .findByCattleIntimationGenId(cattleIntimationGenId)
                .orElse(null);

        if (entity == null) {
            response.setHttpStatus(HttpStatus.NO_CONTENT);
            response.setMessage("No assessment data found");
            return response;
        }

        response.setData(buildModel(entity));
        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Data fetched successfully");

    } catch (Exception e) {
        response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
        response.setMessage("Error : " + e.getLocalizedMessage());
    }

    return response;
}

// ── shared private helper ─────────────────────────────────────────────────
private MarineAssessmentModel buildModel(MarineAssessment entity) {

    MarineAssessmentModel model = new MarineAssessmentModel();

    // ================= Left Side =================
    model.setCost(entity.getCost());
    model.setInsurance(entity.getInsurance());
    model.setFreight(entity.getFreight());
    model.setCif(entity.getCif());
    model.setValueT(entity.getValueT());

    model.setCurrency(entity.getCurrency());
    model.setCurrencyValue(entity.getCurrencyValue());
    model.setValueInInr(entity.getValueInInr());

    model.setValuationBasis(entity.getValuationBasis());
    model.setValuationPercent(entity.getValuationPercent());
    model.setExcessPercent(entity.getExcessPercent());
    model.setExcessAmount(entity.getExcessAmount());
    model.setMinimumExcess(entity.getMinimumExcess());

    // ================= Right Side =================
    model.setGrossLoss(entity.getGrossLoss());

    model.setLossValuationBasis(entity.getLossValuationBasis());
    model.setLossValuationValue(entity.getLossValuationValue());

    model.setSalvageMethod(entity.getSalvageMethod());
    model.setSalvageValue(entity.getSalvageValue());

    model.setChargesMethod(entity.getChargesMethod());
    model.setCharges(entity.getCharges());

    model.setExcessBasis(entity.getExcessBasis());
    model.setExcessDeduction(entity.getExcessDeduction());

    model.setOtherDeductible(entity.getOtherDeductible());
    model.setOtherDeductibleValue(entity.getOtherDeductibleValue());

    model.setNetAssessment(entity.getNetAssessment());

    // ================= MetaData =================
    MetaDataModel meta = new MetaDataModel();
    meta.setCattleIntimationGenId(entity.getCattleIntimationGenId());
    meta.setCompanyGenId(entity.getCompanyGenId());
    meta.setFormVersion(entity.getFormVersion());
    meta.setReferenceNo(entity.getReferenceNo());
    meta.setCreatedBy(entity.getCreatedBy());
    meta.setUpdatedBy(entity.getUpdatedBy());
    meta.setCreatedDtm(entity.getCreatedDtm());
    meta.setUpdatedDtm(entity.getUpdatedDtm());
    model.setMetaData(meta);

    return model;
}

	@Override
	@Transactional(rollbackFor = Exception.class)
	public ResponseModel saveMarineAssessmentSheet(MarineAssessmentSheetModel marineAssessmentSheetModel) {
		String methodName = "saveMarineAssessmentSheet";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : Saving marine assessment sheet by  CattleIntimationGenId: "
					+ marineAssessmentSheetModel.getCattleIntimationGenId() + "  Method Name" + methodName
					+ " Class : " + this.getClass());
			
			
			MarineAssessmentSheet marineAssessmentSheet=marineAssessmentSheetRepo.findByCattleIntimationGenId(marineAssessmentSheetModel.getCattleIntimationGenId());
			
			if(marineAssessmentSheet==null) {
				marineAssessmentSheet=new MarineAssessmentSheet();
				marineAssessmentSheet.setCreatedBy(marineAssessmentSheetModel.getCreatedBy());
			}else {
				marineAssessmentSheet.setUpdatedBy(marineAssessmentSheetModel.getUpdatedBy());
				marineAssessmentSheet.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
			}
			
			marineAssessmentSheet.setCattleIntimationGenId(marineAssessmentSheetModel.getCattleIntimationGenId());
			marineAssessmentSheet.setCompanyGenId(marineAssessmentSheetModel.getCompanyGenId());
			marineAssessmentSheet.setReferenceNo(marineAssessmentSheetModel.getReferenceNo());
			marineAssessmentSheet.setTabName(marineAssessmentSheetModel.getTabName());
			marineAssessmentSheet.setTabData(marineAssessmentSheetModel.getTabData());
			
			MarineAssessmentSheet savedMarineAssessmentSheet=marineAssessmentSheetRepo.save(marineAssessmentSheet);
			
			ResponseModel saveMarineAssessmentDetailsResponse =saveMarineAssessmentDetails(marineAssessmentSheetModel.getAssessmentPanel());
			
			if(saveMarineAssessmentDetailsResponse.getHttpStatus().equals(HttpStatus.EXPECTATION_FAILED)) {
				log.error("Respond : An error occurred while saving marine assessment by CattleIntimationGenId :  "+
			               marineAssessmentSheetModel.getCattleIntimationGenId() +", "+saveMarineAssessmentDetailsResponse.getMessage() ,
						"  Method Name" + methodName + " Class : " + this.getClass());
				throw new RuntimeException(saveMarineAssessmentDetailsResponse.getMessage().toString());
			}
			// ──  STATUS BLOCK KISHORE START  ──
			Long intimationId = marineAssessmentSheetModel.getCattleIntimationGenId();
			String actor = (marineAssessmentSheetModel.getUpdatedBy() != null && !marineAssessmentSheetModel.getUpdatedBy().isEmpty())
					? marineAssessmentSheetModel.getUpdatedBy()
					: marineAssessmentSheetModel.getCreatedBy();

			CattleIntimationDetails intimation = cattleIntimationDetailsRepo.findById(intimationId)
					.orElseThrow(() -> new RuntimeException("Validation Exception: Target intimation mapping token does not exist."));

			if (intimation.getCurrentStatus() != null 
				    && intimation.getCurrentStatus() < CommonConstants.STATUS_CATTLE_ASSESSMENT_UPLOADED
				    && intimation.getCurrentStatus() != CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED) {

				    intimation.setCurrentStatus(CommonConstants.STATUS_CATTLE_ASSESSMENT_UPLOADED);
				    intimation.setUpdatedBy(actor);
				    intimation.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
				    cattleIntimationDetailsRepo.save(intimation);
				}
			// ── STATUS KISHORE END  ──
		
			response.setData(savedMarineAssessmentSheet);
			response.setHttpStatus(HttpStatus.OK);
			response.setMessage("Data save Successfully");

			log.info("Respond : data saved successfully -- marine assessment sheet by  CattleIntimationGenId : "
					+ marineAssessmentSheetModel.getCattleIntimationGenId() + "  Method Name" + methodName
					+ " Class : " + this.getClass());

		} catch (Exception e) {
			log.error("Respond : An error occurred while saving marine assessment sheet by CattleIntimationGenId :  "+marineAssessmentSheetModel.getCattleIntimationGenId() +", error : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;

	}

	@Override
	public ResponseModel getMarineAssessmentSheet(Long cattleIntimationGenId) {
		String methodName = "getMarineAssessmentSheet";
		ResponseModel response = new ResponseModel();
		try {
			log.info("Request : fetching marine assessment sheet by  CattleIntimationGenId: "
					+ cattleIntimationGenId + "  Method Name" + methodName
					+ " Class : " + this.getClass());
			
			MarineAssessmentSheet marineAssessmentSheet=marineAssessmentSheetRepo.findByCattleIntimationGenId(cattleIntimationGenId);
			
			if(marineAssessmentSheet!=null) {
				
				MarineAssessmentSheetModel marineAssessmentSheetModel=new MarineAssessmentSheetModel();
				
				ResponseModel responseMarineAssessmentDetails =getMarineAssessmentDetails(cattleIntimationGenId);
				
				if(responseMarineAssessmentDetails.getHttpStatus().equals(HttpStatus.OK) && responseMarineAssessmentDetails.getData()!=null) {
					
					MarineAssessmentModel marineAssessmentModel=(MarineAssessmentModel)responseMarineAssessmentDetails.getData();
					marineAssessmentSheetModel.setAssessmentPanel(marineAssessmentModel);
				}
				
				marineAssessmentSheetModel.setCattleIntimationGenId(marineAssessmentSheet.getCattleIntimationGenId());
				marineAssessmentSheetModel.setCompanyGenId(marineAssessmentSheet.getCompanyGenId());
				marineAssessmentSheetModel.setCreatedBy(marineAssessmentSheet.getCreatedBy());
				marineAssessmentSheetModel.setReferenceNo(marineAssessmentSheet.getReferenceNo());
				marineAssessmentSheetModel.setTabData(marineAssessmentSheet.getTabData());
				marineAssessmentSheetModel.setTabName(marineAssessmentSheet.getTabName());
				marineAssessmentSheetModel.setUpdatedBy(marineAssessmentSheet.getUpdatedBy());
				
				log.info("Response : data fetched successfully marine assessment sheet by  CattleIntimationGenId: "
						+ cattleIntimationGenId + "  Method Name" + methodName
						+ " Class : " + this.getClass());
				response.setData(marineAssessmentSheetModel);
				response.setHttpStatus(HttpStatus.OK);
				response.setMessage("Data fetched Successfully");
			}else {
				
				log.info("Response :NO data found marine assessment sheet by  CattleIntimationGenId: "
						+ cattleIntimationGenId + "  Method Name" + methodName
						+ " Class : " + this.getClass());
				response.setHttpStatus(HttpStatus.NO_CONTENT);
				response.setMessage("No Data Found");
			}
			

		} catch (Exception e) {
			log.error("Respond : An error occurred while fetching  marine assessment sheet by CattleIntimationGenId :  "+cattleIntimationGenId +", error : " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
			response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
			response.setMessage("Error : " + e.getLocalizedMessage());
		}
		return response;
	}
}
package com.insuretech.survey.serviceImpl;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.BeanUtils;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.insuretech.survey.entity.MarineJirDetails;
import com.insuretech.survey.entity.MarineJirInvoiceItem;
import com.insuretech.survey.constant.CommonConstants;
import com.insuretech.survey.entity.CattleIntimationDetails;
import com.insuretech.survey.entity.Efficiency;
import com.insuretech.survey.entity.MarineAboutPolicy;
import com.insuretech.survey.entity.MarineAssessment;
import com.insuretech.survey.entity.MarineAssessmentSheet;
import com.insuretech.survey.entity.MarineEWayBillItem;
import com.insuretech.survey.entity.MarineGrLrItem;
import com.insuretech.survey.entity.MarineIncidentDetails;
import com.insuretech.survey.entity.MarineInvoiceItem;
import com.insuretech.survey.model.MarineJirFullRequestModel;
import com.insuretech.survey.model.MarineJirInvoiceItemModel;
import com.insuretech.survey.model.MarineAssessmentModel;
import com.insuretech.survey.model.MarineAssessmentSheetModel;
import com.insuretech.survey.model.MarineEWayBillItemModel;
import com.insuretech.survey.model.MarineGrLrItemModel;
import com.insuretech.survey.model.MarineIncidentFullRequestModel;
import com.insuretech.survey.model.MarineInvoiceItemModel;
import com.insuretech.survey.model.MarineMetaDataModel;
import com.insuretech.survey.model.MarinePolicyApiRequestModel;
import com.insuretech.survey.model.MetaDataModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.repo.MarineIncidentDetailsRepo;
import com.insuretech.survey.repo.MarineInvoiceItemRepo;
import com.insuretech.survey.repo.MarineJirDetailsRepo;
import com.insuretech.survey.repo.MarineJirInvoiceItemRepo;
import com.insuretech.survey.repo.CattleIntimationDetailsRepo;
import com.insuretech.survey.repo.MarineAboutPolicyRepo;
import com.insuretech.survey.repo.MarineEWayBillItemRepo;
import com.insuretech.survey.repo.MarineGrLrItemRepo;
import com.insuretech.survey.service.MarineService;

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

        if (intimation.getCurrentStatus() < CommonConstants.STATUS_CATTLE_INCIDENT_UPLOADED) {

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
            if (intimation.getCurrentStatus() < CommonConstants.POLICY_DETAILS_FILLED) {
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
            if (intimation.getCurrentStatus() < CommonConstants.STATUS_MARINE_JIR_UPLOADED) {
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

			if (intimation.getCurrentStatus() < CommonConstants.STATUS_CATTLE_ASSESSMENT_UPLOADED) {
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
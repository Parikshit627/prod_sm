package com.misc.serviceImpl;

import java.sql.Timestamp;
import java.util.stream.Collectors;
import com.misc.model.TempReplicaListItemModel;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Calendar;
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

import com.misc.constant.CommonConstants;
import com.misc.entity.AboutClaim;
import com.misc.entity.AboutLoss;
import com.misc.entity.AboutLossLor;
import com.misc.entity.AnnexureCoverPage;
import com.misc.entity.CattleAnnexureChecklist;
import com.misc.entity.CattleConclusion;
import com.misc.entity.CattleIntimationDetails;
import com.misc.entity.EngineeringAssessment;
import com.misc.entity.EngineeringAssessmentSheet;
import com.misc.entity.EngineeringEsrDetails;
import com.misc.entity.EngineeringEsrItem;
import com.misc.entity.EngineeringFieldSurveyDetails;
import com.misc.entity.MarineAboutPolicy;
import com.misc.entity.MarineCommunication;
import com.misc.entity.ReferenceCattleIntimationDetails;
import com.misc.entity.ReferenceNoCounter;
import com.misc.model.EngineeringAssessmentModel;
import com.misc.model.EngineeringAssessmentSheetModel;
import com.misc.model.EngineeringEsrFullRequestModel;
import com.misc.model.EngineeringEsrItemModel;
import com.misc.model.EngineeringFieldSurveyFullRequestModel;
import com.misc.model.MarineMetaDataModel;
import com.misc.model.MetaDataModel;
import com.misc.model.ReplicateMarineRequestModel;
import com.misc.model.ResponseModel;
import com.misc.service.EngineeringService;

@Service
public class EngineeringServiceImpl extends AbstractMasterRepository implements EngineeringService {

    private static final Logger log = LoggerFactory.getLogger(EngineeringServiceImpl.class);
    
    //kishore start
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveEngineeringEsrDetails(EngineeringEsrFullRequestModel request) {
        String method = "saveEngineeringEsrDetails";
        ResponseModel response = new ResponseModel();

        try {
            log.info("Request context received inside {} | Class: {}", method, this.getClass().getName());

            // 1. Payload Validation
            if (request == null || request.getMetaData() == null || request.getMetaData().getCattleIntimationGenId() == null) {
                log.warn("Validation failed: Request payload or metadata/cattleIntimationGenId is missing in {}", method);
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid request context parameters: cattleIntimationGenId is missing.");
                return response;
            }

            Long intimationId = request.getMetaData().getCattleIntimationGenId();
            String actor = (request.getMetaData().getUpdatedBy() != null && !request.getMetaData().getUpdatedBy().isEmpty())
                    ? request.getMetaData().getUpdatedBy()
                    : request.getMetaData().getCreatedBy();

            log.info("Processing save for cattleIntimationGenId: {} by actor: {}", intimationId, actor);

            // 2. Fetch and Update Cattle Intimation Status
            CattleIntimationDetails intimation = cattleIntimationDetailsRepo.findById(intimationId)
                    .orElseThrow(() -> {
                        log.error("Target intimation not found for ID: {} inside {}", intimationId, method);
                        return new RuntimeException("Validation Exception: Target intimation mapping token does not exist.");
                    });

            if (intimation.getCurrentStatus() != null 
                    && intimation.getCurrentStatus() < CommonConstants.STATUS_MARINE_JIR_UPLOADED
                    && intimation.getCurrentStatus() != CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED) {

                log.info("Advancing workflow status for intimation ID: {} from status: {} to: {}", 
                        intimationId, intimation.getCurrentStatus(), CommonConstants.STATUS_MARINE_JIR_UPLOADED);

                intimation.setCurrentStatus(CommonConstants.STATUS_MARINE_JIR_UPLOADED);
                intimation.setUpdatedBy(actor);
                intimation.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
                cattleIntimationDetailsRepo.save(intimation);
            }

            // 3. Upsert Master Engineering Details
            EngineeringEsrDetails entity = engineeringEsrDetailsRepo.findByCattleIntimationGenId(intimationId)
                    .orElse(new EngineeringEsrDetails());

            BeanUtils.copyProperties(request, entity, "items", "metaData");

            entity.setCattleIntimationGenId(intimationId);
            entity.setCompanyGenId(intimation.getCompanyGenId());
            entity.setReferenceNo(intimation.getReferenceNo());
            entity.setSource(request.getMetaData().getSource());
            entity.setFormVersion(request.getMetaData().getFormVersion());

            if (entity.getId() == null) {
                log.info("Creating NEW EngineeringEsrDetails record for intimation ID: {}", intimationId);
                entity.setCreatedBy(actor);
                entity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
                entity.setCurrentStatus(201);
            } else {
                log.info("Updating EXISTING EngineeringEsrDetails record (ID: {}) for intimation ID: {}", entity.getId(), intimationId);
                entity.setUpdatedBy(actor);
                entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
            }

            EngineeringEsrDetails savedEntity = engineeringEsrDetailsRepo.save(entity);
            log.info("EngineeringEsrDetails master record saved successfully with ID: {}", savedEntity.getId());

            // 4. Re-index Child Item Rows
            log.info("Clearing existing child item rows for intimation ID: {}", intimationId);
            engineeringEsrItemRepo.deleteByCattleIntimationGenId(intimationId);
            
            if (request.getItems() != null && !request.getItems().isEmpty()) {
                log.info("Saving {} new child item rows for intimation ID: {}", request.getItems().size(), intimationId);
                for (EngineeringEsrItemModel model : request.getItems()) {
                    EngineeringEsrItem item = new EngineeringEsrItem();
                    BeanUtils.copyProperties(model, item, "id");
                    item.setCattleIntimationGenId(intimationId);
                    engineeringEsrItemRepo.save(item);
                }
                log.info("All child item rows saved successfully for intimation ID: {}", intimationId);
            } else {
                log.info("No child item rows provided in request payload for intimation ID: {}", intimationId);
            }

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Engineering Survey Report (ESR) details captured successfully.");
            response.setData(request);

            log.info("Successfully completed {} for cattleIntimationGenId: {}", method, intimationId);

        } catch (Exception e) {
            log.error("Error occurred while saving ESR details in method {}: {}", method, e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed saving ESR details: " + e.getLocalizedMessage());
        }

        return response;
    }

    @Override
    public ResponseModel getEngineeringEsrDetails(Long cattleIntimationGenId) {
        String method = "getEngineeringEsrDetails";
        ResponseModel response = new ResponseModel();

        try {
            log.info("Request context received inside {} for cattleIntimationGenId: {}", method, cattleIntimationGenId);

            if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
                log.warn("Validation failed: cattleIntimationGenId is null or 0 in {}", method);
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid request context parameters: cattleIntimationGenId is missing.");
                return response;
            }

            Optional<EngineeringEsrDetails> entityOpt = engineeringEsrDetailsRepo.findByCattleIntimationGenId(cattleIntimationGenId);
            if (entityOpt.isEmpty()) {
                log.info("No active Engineering Survey Report found for cattleIntimationGenId: {}", cattleIntimationGenId);
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No active Engineering Survey Report (ESR) profile indexed under this identifier.");
                return response;
            }

            EngineeringEsrDetails entity = entityOpt.get();
            log.info("Master ESR record found (ID: {}) for intimation ID: {}", entity.getId(), cattleIntimationGenId);

            EngineeringEsrFullRequestModel model = new EngineeringEsrFullRequestModel();
            BeanUtils.copyProperties(entity, model);

            // Populate Metadata
            MarineMetaDataModel meta = new MarineMetaDataModel();
            meta.setCattleIntimationGenId(entity.getCattleIntimationGenId());
            meta.setReferenceNo(entity.getReferenceNo());
            meta.setCompanyGenId(entity.getCompanyGenId());
            meta.setSource(entity.getSource());
            meta.setFormVersion(entity.getFormVersion());
            meta.setCreatedBy(entity.getCreatedBy());
            meta.setUpdatedBy(entity.getUpdatedBy());
            model.setMetaData(meta);

            // Fetch Child Items
            List<EngineeringEsrItem> items = engineeringEsrItemRepo.findByCattleIntimationGenId(cattleIntimationGenId);
            log.info("Fetched {} child items for cattleIntimationGenId: {}", items.size(), cattleIntimationGenId);

            List<EngineeringEsrItemModel> itemModels = new ArrayList<>();
            for (EngineeringEsrItem item : items) {
                EngineeringEsrItemModel itemModel = new EngineeringEsrItemModel();
                BeanUtils.copyProperties(item, itemModel);
                itemModels.add(itemModel);
            }
            model.setItems(itemModels);

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Execution processed successfully.");
            response.setData(model);

            log.info("Successfully fetched ESR details for cattleIntimationGenId: {}", cattleIntimationGenId);

        } catch (Exception e) {
            log.error("Error occurred while fetching ESR details in method {}: {}", method, e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed retrieving ESR details: " + e.getLocalizedMessage());
        }

        return response;
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveEngineeringAssessmentDetails(EngineeringAssessmentModel request) {
        ResponseModel response = new ResponseModel();

        try {
            Long cattleId = request.getMetaData().getCattleIntimationGenId();

            EngineeringAssessment entity = engineeringAssessmentDetailsRepo
                    .findByCattleIntimationGenId(cattleId)
                    .orElse(new EngineeringAssessment());

            entity.setCattleIntimationGenId(cattleId);
            entity.setCompanyGenId(request.getMetaData().getCompanyGenId());
            entity.setFormVersion(request.getMetaData().getFormVersion());
            entity.setReferenceNo(request.getMetaData().getReferenceNo());

            // ================= Left Side =================
            entity.setCost(request.getCost());
            entity.setInsurance(request.getInsurance());
            entity.setFreight(request.getFreight());
            entity.setFreightOthers(request.getFreightOthers());
            entity.setCif(request.getCif());
            entity.setAveragePercent(request.getAveragePercent());

            entity.setLossTypeSelect(request.getLossTypeSelect());
            entity.setExcessBaseSelect(request.getExcessBaseSelect());
            entity.setExcessPercent(request.getExcessPercent());
            entity.setExcessAmount(request.getExcessAmount());
            entity.setMinimumExcess(request.getMinimumExcess());
            entity.setAssessmentNotes(request.getAssessmentNotes());

            // ================= Right Side =================
            entity.setGrossLoss(request.getGrossLoss());
            entity.setDepMethod(request.getDepMethod());
            entity.setValuationLossInput(request.getValuationLossInput());

            entity.setSalvageMethod(request.getSalvageMethod());
            entity.setSalvage(request.getSalvage());

            entity.setLossMinMethod(request.getLossMinMethod());
            entity.setCharges(request.getCharges());

            entity.setSubtotal(request.getSubtotal());

            entity.setAverageClauseSelect(request.getAverageClauseSelect());
            entity.setAverageClauseDeduction(request.getAverageClauseDeduction());

            entity.setExcessDeduction(request.getExcessDeduction());

            entity.setOtherDeductionType(request.getOtherDeductionType());
            entity.setOtherDeductible(request.getOtherDeductible());

            entity.setNetAssessment(request.getNetAssessment());
            entity.setAmountInWords(request.getAmountInWords());

            if (entity.getEngineeringAssessmentGenId() != null) {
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

            EngineeringAssessment savedEntity = engineeringAssessmentDetailsRepo.save(entity);

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Engineering Assessment saved successfully");
            response.setData(buildModel(savedEntity));

        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
            response.setMessage("Error : " + e.getLocalizedMessage());
        }

        return response;
    }

    @Override
    public ResponseModel getEngineeringAssessmentDetails(Long cattleIntimationGenId) {
        ResponseModel response = new ResponseModel();

        try {
            EngineeringAssessment entity = engineeringAssessmentDetailsRepo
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

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveEngineeringAssessmentSheet(EngineeringAssessmentSheetModel engineeringAssessmentSheetModel) {
        String methodName = "saveEngineeringAssessmentSheet";
        ResponseModel response = new ResponseModel();

        try {
            log.info("Request : Saving engineering assessment sheet by CattleIntimationGenId: "
                    + engineeringAssessmentSheetModel.getCattleIntimationGenId() + " Method Name " + methodName
                    + " Class : " + this.getClass());

            EngineeringAssessmentSheet engineeringAssessmentSheet = 
                engineeringAssessmentSheetRepo.findByCattleIntimationGenId(engineeringAssessmentSheetModel.getCattleIntimationGenId());

            if (engineeringAssessmentSheet == null) {
                engineeringAssessmentSheet = new EngineeringAssessmentSheet();
                engineeringAssessmentSheet.setCreatedBy(engineeringAssessmentSheetModel.getCreatedBy());
            } else {
                engineeringAssessmentSheet.setUpdatedBy(engineeringAssessmentSheetModel.getUpdatedBy());
                engineeringAssessmentSheet.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
            }

            engineeringAssessmentSheet.setCattleIntimationGenId(engineeringAssessmentSheetModel.getCattleIntimationGenId());
            engineeringAssessmentSheet.setCompanyGenId(engineeringAssessmentSheetModel.getCompanyGenId());
            engineeringAssessmentSheet.setReferenceNo(engineeringAssessmentSheetModel.getReferenceNo());
            engineeringAssessmentSheet.setTabName(engineeringAssessmentSheetModel.getTabName());
            engineeringAssessmentSheet.setTabData(engineeringAssessmentSheetModel.getTabData());

            EngineeringAssessmentSheet savedEngineeringAssessmentSheet = engineeringAssessmentSheetRepo.save(engineeringAssessmentSheet);

            ResponseModel saveEngineeringAssessmentDetailsResponse = saveEngineeringAssessmentDetails(engineeringAssessmentSheetModel.getAssessmentPanel());

            if (saveEngineeringAssessmentDetailsResponse.getHttpStatus().equals(HttpStatus.EXPECTATION_FAILED)) {
                log.error("Respond : An error occurred while saving engineering assessment by CattleIntimationGenId : "
                        + engineeringAssessmentSheetModel.getCattleIntimationGenId() + ", " + saveEngineeringAssessmentDetailsResponse.getMessage(),
                        " Method Name " + methodName + " Class : " + this.getClass());
                throw new RuntimeException(saveEngineeringAssessmentDetailsResponse.getMessage().toString());
            }

            // ── STATUS BLOCK ──
            Long intimationId = engineeringAssessmentSheetModel.getCattleIntimationGenId();
            String actor = (engineeringAssessmentSheetModel.getUpdatedBy() != null && !engineeringAssessmentSheetModel.getUpdatedBy().isEmpty())
                    ? engineeringAssessmentSheetModel.getUpdatedBy()
                    : engineeringAssessmentSheetModel.getCreatedBy();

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

            response.setData(savedEngineeringAssessmentSheet);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Data save Successfully");

            log.info("Respond : data saved successfully -- engineering assessment sheet by CattleIntimationGenId : "
                    + engineeringAssessmentSheetModel.getCattleIntimationGenId() + " Method Name " + methodName
                    + " Class : " + this.getClass());

        } catch (Exception e) {
            log.error("Respond : An error occurred while saving engineering assessment sheet by CattleIntimationGenId : "
                    + engineeringAssessmentSheetModel.getCattleIntimationGenId() + ", error : " + e.getMessage(),
                    " Method Name " + methodName + " Class : " + this.getClass());
            response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
            response.setMessage("Error : " + e.getLocalizedMessage());
        }

        return response;
    }

    @Override
    public ResponseModel getEngineeringAssessmentSheet(Long cattleIntimationGenId) {
        String methodName = "getEngineeringAssessmentSheet";
        ResponseModel response = new ResponseModel();

        try {
            log.info("Request : fetching engineering assessment sheet by CattleIntimationGenId: "
                    + cattleIntimationGenId + " Method Name " + methodName
                    + " Class : " + this.getClass());

            EngineeringAssessmentSheet engineeringAssessmentSheet = engineeringAssessmentSheetRepo.findByCattleIntimationGenId(cattleIntimationGenId);

            if (engineeringAssessmentSheet != null) {

                EngineeringAssessmentSheetModel engineeringAssessmentSheetModel = new EngineeringAssessmentSheetModel();

                ResponseModel responseEngineeringAssessmentDetails = getEngineeringAssessmentDetails(cattleIntimationGenId);

                if (responseEngineeringAssessmentDetails.getHttpStatus().equals(HttpStatus.OK) && responseEngineeringAssessmentDetails.getData() != null) {

                    EngineeringAssessmentModel engineeringAssessmentModel = (EngineeringAssessmentModel) responseEngineeringAssessmentDetails.getData();
                    engineeringAssessmentSheetModel.setAssessmentPanel(engineeringAssessmentModel);
                }

                engineeringAssessmentSheetModel.setCattleIntimationGenId(engineeringAssessmentSheet.getCattleIntimationGenId());
                engineeringAssessmentSheetModel.setCompanyGenId(engineeringAssessmentSheet.getCompanyGenId());
                engineeringAssessmentSheetModel.setCreatedBy(engineeringAssessmentSheet.getCreatedBy());
                engineeringAssessmentSheetModel.setReferenceNo(engineeringAssessmentSheet.getReferenceNo());
                engineeringAssessmentSheetModel.setTabData(engineeringAssessmentSheet.getTabData());
                engineeringAssessmentSheetModel.setTabName(engineeringAssessmentSheet.getTabName());
                engineeringAssessmentSheetModel.setUpdatedBy(engineeringAssessmentSheet.getUpdatedBy());

                log.info("Response : data fetched successfully engineering assessment sheet by CattleIntimationGenId: "
                        + cattleIntimationGenId + " Method Name " + methodName
                        + " Class : " + this.getClass());
                response.setData(engineeringAssessmentSheetModel);
                response.setHttpStatus(HttpStatus.OK);
                response.setMessage("Data fetched Successfully");
            } else {

                log.info("Response : NO data found engineering assessment sheet by CattleIntimationGenId: "
                        + cattleIntimationGenId + " Method Name " + methodName
                        + " Class : " + this.getClass());
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No Data Found");
            }

        } catch (Exception e) {
            log.error("Respond : An error occurred while fetching engineering assessment sheet by CattleIntimationGenId : "
                    + cattleIntimationGenId + ", error : " + e.getMessage(),
                    " Method Name " + methodName + " Class : " + this.getClass());
            response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
            response.setMessage("Error : " + e.getLocalizedMessage());
        }

        return response;
    }

    // ── shared private helper ─────────────────────────────────────────────────
    private EngineeringAssessmentModel buildModel(EngineeringAssessment entity) {

        EngineeringAssessmentModel model = new EngineeringAssessmentModel();

        // ================= Left Side =================
        model.setCost(entity.getCost());
        model.setInsurance(entity.getInsurance());
        model.setFreight(entity.getFreight());
        model.setFreightOthers(entity.getFreightOthers());
        model.setCif(entity.getCif());
        model.setAveragePercent(entity.getAveragePercent());

        model.setLossTypeSelect(entity.getLossTypeSelect());
        model.setExcessBaseSelect(entity.getExcessBaseSelect());
        model.setExcessPercent(entity.getExcessPercent());
        model.setExcessAmount(entity.getExcessAmount());
        model.setMinimumExcess(entity.getMinimumExcess());
        model.setAssessmentNotes(entity.getAssessmentNotes());

        // ================= Right Side =================
        model.setGrossLoss(entity.getGrossLoss());
        model.setDepMethod(entity.getDepMethod());
        model.setValuationLossInput(entity.getValuationLossInput());

        model.setSalvageMethod(entity.getSalvageMethod());
        model.setSalvage(entity.getSalvage());

        model.setLossMinMethod(entity.getLossMinMethod());
        model.setCharges(entity.getCharges());

        model.setSubtotal(entity.getSubtotal());

        model.setAverageClauseSelect(entity.getAverageClauseSelect());
        model.setAverageClauseDeduction(entity.getAverageClauseDeduction());

        model.setExcessDeduction(entity.getExcessDeduction());

        model.setOtherDeductionType(entity.getOtherDeductionType());
        model.setOtherDeductible(entity.getOtherDeductible());

        model.setNetAssessment(entity.getNetAssessment());
        model.setAmountInWords(entity.getAmountInWords());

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
    
    
    //Field Survey
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveEngineeringFieldSurveyDetails(EngineeringFieldSurveyFullRequestModel request) {
        String method = "saveEngineeringFieldSurveyDetails";
        ResponseModel response = new ResponseModel();

        try {
            log.info("Request context received inside {} | Class: {}", method, this.getClass().getName());

            // 1. Payload Validation
            if (request == null || request.getMetaData() == null || request.getMetaData().getCattleIntimationGenId() == null) {
                log.warn("Validation failed: Request payload or metadata/cattleIntimationGenId is missing in {}", method);
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid request context parameters: cattleIntimationGenId is missing.");
                return response;
            }

            Long intimationId = request.getMetaData().getCattleIntimationGenId();
            String actor = (request.getMetaData().getUpdatedBy() != null && !request.getMetaData().getUpdatedBy().isEmpty())
                    ? request.getMetaData().getUpdatedBy()
                    : request.getMetaData().getCreatedBy();

            log.info("Processing field survey save for cattleIntimationGenId: {} by actor: {}", intimationId, actor);

            // 2. Fetch and Validate Cattle Intimation
            CattleIntimationDetails intimation = cattleIntimationDetailsRepo.findById(intimationId)
                    .orElseThrow(() -> {
                        log.error("Target intimation not found for ID: {} inside {}", intimationId, method);
                        return new RuntimeException("Validation Exception: Target intimation mapping token does not exist.");
                    });

            // Advance workflow status if applicable
            if (intimation.getCurrentStatus() != null 
                    && intimation.getCurrentStatus() < CommonConstants.STATUS_CATTLE_INCIDENT_UPLOADED
                    && intimation.getCurrentStatus() != CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED) {

                log.info("Advancing workflow status for intimation ID: {} to Field Survey status: {}", 
                        intimationId, CommonConstants.STATUS_CATTLE_INCIDENT_UPLOADED);

                intimation.setCurrentStatus(CommonConstants.STATUS_CATTLE_INCIDENT_UPLOADED); // 35
                intimation.setUpdatedBy(actor);
                intimation.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
                cattleIntimationDetailsRepo.save(intimation);
            }

            // 3. Upsert Engineering Field Survey Entity
            EngineeringFieldSurveyDetails entity = engineeringFieldSurveyDetailsRepo.findByCattleIntimationGenId(intimationId)
                    .orElse(new EngineeringFieldSurveyDetails());

            BeanUtils.copyProperties(request, entity, "metaData");

            entity.setCattleIntimationGenId(intimationId);
            entity.setCompanyGenId(intimation.getCompanyGenId());
            entity.setReferenceNo(intimation.getReferenceNo());
            entity.setSource(request.getMetaData().getSource());
            entity.setFormVersion(request.getMetaData().getFormVersion());

            if (entity.getEngineeringFieldSurveyGenId() == null) {
                log.info("Creating NEW EngineeringFieldSurveyDetails record for intimation ID: {}", intimationId);
                entity.setCreatedBy(actor);
                entity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
                entity.setCurrentStatus(201);
            } else {
                log.info("Updating EXISTING EngineeringFieldSurveyDetails record (ID: {}) for intimation ID: {}", 
                        entity.getEngineeringFieldSurveyGenId(), intimationId);
                entity.setUpdatedBy(actor);
                entity.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
            }

            EngineeringFieldSurveyDetails savedEntity = engineeringFieldSurveyDetailsRepo.save(entity);
            log.info("EngineeringFieldSurveyDetails record saved successfully with ID: {}", savedEntity.getEngineeringFieldSurveyGenId());

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Engineering Field Survey details (Basic & Advanced) captured successfully.");
            response.setData(request);

            log.info("Successfully completed {} for cattleIntimationGenId: {}", method, intimationId);

        } catch (Exception e) {
            log.error("Error occurred while saving Field Survey details in method {}: {}", method, e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed saving Field Survey details: " + e.getLocalizedMessage());
        }

        return response;
    }

    @Override
    public ResponseModel getEngineeringFieldSurveyDetails(Long cattleIntimationGenId) {
        String method = "getEngineeringFieldSurveyDetails";
        ResponseModel response = new ResponseModel();

        try {
            log.info("Request context received inside {} for cattleIntimationGenId: {}", method, cattleIntimationGenId);

            if (cattleIntimationGenId == null || cattleIntimationGenId == 0L) {
                log.warn("Validation failed: cattleIntimationGenId is null or 0 in {}", method);
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                response.setMessage("Invalid request context parameters: cattleIntimationGenId is missing.");
                return response;
            }

            Optional<EngineeringFieldSurveyDetails> entityOpt = engineeringFieldSurveyDetailsRepo.findByCattleIntimationGenId(cattleIntimationGenId);
            if (entityOpt.isEmpty()) {
                log.info("No active Field Survey Report found for cattleIntimationGenId: {}", cattleIntimationGenId);
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No active Engineering Field Survey profile indexed under this identifier.");
                return response;
            }

            EngineeringFieldSurveyDetails entity = entityOpt.get();
            log.info("Field Survey record found (ID: {}) for intimation ID: {}", entity.getEngineeringFieldSurveyGenId(), cattleIntimationGenId);

            EngineeringFieldSurveyFullRequestModel model = new EngineeringFieldSurveyFullRequestModel();
            BeanUtils.copyProperties(entity, model);

            // Populate MetaData Model
            
            MarineMetaDataModel meta = new MarineMetaDataModel();
            meta.setCattleIntimationGenId(entity.getCattleIntimationGenId());
            meta.setReferenceNo(entity.getReferenceNo());
            meta.setCompanyGenId(entity.getCompanyGenId());
            meta.setSource(entity.getSource());
            meta.setFormVersion(entity.getFormVersion());
            meta.setCreatedBy(entity.getCreatedBy());
            meta.setUpdatedBy(entity.getUpdatedBy());
            model.setMetaData(meta);

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Field Survey details retrieved successfully.");
            response.setData(model);

            log.info("Successfully fetched Field Survey details for cattleIntimationGenId: {}", cattleIntimationGenId);

        } catch (Exception e) {
            log.error("Error occurred while fetching Field Survey details in method {}: {}", method, e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed retrieving Field Survey details: " + e.getLocalizedMessage());
        }

        return response;
    }
    
 // =====================================================
 // TEMPORARY REFERENCE APIs FOR ENGINEERING
 // =====================================================

 @Override
 @Transactional(rollbackFor = Exception.class)
 public ResponseModel createTempReplica(ReplicateMarineRequestModel request) {

     ResponseModel response = new ResponseModel();

     if (request == null
             || request.getCattleIntimationGenId() == null
             || request.getCreatedBy() == null
             || request.getCreatedBy().trim().isEmpty()) {

         response.setHttpStatus(HttpStatus.BAD_REQUEST);
         response.setMessage("Invalid parameter: cattleIntimationGenId and createdBy are required.");
         return response;
     }

     Long parentId = request.getCattleIntimationGenId();
     String actor = request.getCreatedBy();

     try {

         // 1. Fetch parent intimation
         CattleIntimationDetails parentMaster = cattleIntimationDetailsRepo.findById(parentId)
                 .orElseThrow(() ->
                         new RuntimeException("Parent CattleIntimationDetails not found: " + parentId));

         // 2. Count active ENGINEERING temporary references
         int activeCount = referenceCattleIntimationDetailsRepo
                 .countByParentCattleIntimationGenIdAndCurrentStatusAndProductType(
                         parentId,
                         CommonConstants.TEMP_REFERENCE_ACTIVE,
                         "ENGINEERING"
                 );

         if (activeCount >= 3) {
             response.setHttpStatus(HttpStatus.BAD_REQUEST);
             response.setMessage("Maximum 3 active Engineering temporary references are allowed.");
             return response;
         }

         // 3. Generate Engineering temporary reference sequence
         int totalCount = referenceCattleIntimationDetailsRepo
                 .countByParentCattleIntimationGenIdAndProductType(
                         parentId,
                         "ENGINEERING"
                 );

         int nextSequence = totalCount + 1;

         String tempRefNo = "TEMP" + nextSequence + "-" + parentMaster.getReferenceNo();

         // 4. Create temporary reference
         ReferenceCattleIntimationDetails tempEntity =
                 new ReferenceCattleIntimationDetails();

         BeanUtils.copyProperties(
                 parentMaster,
                 tempEntity,
                 "cattleIntimationGenId",
                 "latestTempRefId"
         );

         tempEntity.setParentCattleIntimationGenId(parentId);
         tempEntity.setProductType("ENGINEERING");
         tempEntity.setTempReferenceNo(tempRefNo);
         tempEntity.setCreatedBy(actor);
         tempEntity.setCurrentStatus(CommonConstants.TEMP_REFERENCE_ACTIVE);
         tempEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
         tempEntity.setUpdatedBy(null);
         tempEntity.setUpdatedDtm(null);

         ReferenceCattleIntimationDetails savedEntity =
                 referenceCattleIntimationDetailsRepo.save(tempEntity);

      // Update latest temporary reference ID in parent table
         parentMaster.setLatestTempRefId(savedEntity.getTempRefGenId());
         cattleIntimationDetailsRepo.save(parentMaster);


        

         Map<String, Object> responseData = new HashMap<>();

         responseData.put("tempRefGenId", savedEntity.getTempRefGenId());
         responseData.put("parentCattleIntimationGenId",
                 savedEntity.getParentCattleIntimationGenId());
         responseData.put("tempReferenceNo", savedEntity.getTempReferenceNo());

         response.setHttpStatus(HttpStatus.OK);
         response.setMessage("Engineering Temporary Reference Created Successfully");
         response.setData(responseData);

     } catch (Exception e) {

         log.error("Error creating Engineering temporary reference: {}", e.getMessage(), e);

         response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
         response.setMessage("Failed to create Engineering temporary reference: " + e.getLocalizedMessage());
     }

     return response;
 }


 @Override
 public ResponseModel getTempReplicasByParentId(Long parentCattleIntimationGenId) {

     ResponseModel response = new ResponseModel();

     if (parentCattleIntimationGenId == null || parentCattleIntimationGenId <= 0) {
         response.setHttpStatus(HttpStatus.BAD_REQUEST);
         response.setMessage("Invalid parentCattleIntimationGenId.");
         return response;
     }

     try {

         List<ReferenceCattleIntimationDetails> entityList =
                 referenceCattleIntimationDetailsRepo
                         .findByParentCattleIntimationGenIdAndCurrentStatusAndProductType(
                                 parentCattleIntimationGenId,
                                 CommonConstants.TEMP_REFERENCE_ACTIVE,
                                 "ENGINEERING"
                         );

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
         response.setMessage("Engineering Temporary References Retrieved Successfully");
         response.setData(resultList);

     } catch (Exception e) {

         log.error("Error fetching Engineering temporary references: {}", e.getMessage(), e);

         response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
         response.setMessage("Failed to fetch Engineering temporary references: " + e.getLocalizedMessage());
     }

     return response;
 }
 // =========================================================================
    // REPLICATION LOGIC FOR ENGINEERING
    // =========================================================================
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel replicateEngineeringRequest(ReplicateMarineRequestModel request) {
        String method = "replicateEngineeringRequest";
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

        log.info("Executing Engineering replication for source ID: {} by user: {}", sourceId, createdBy);

        try {

        	// Validate Engineering temporary reference before cloning

        	ReferenceCattleIntimationDetails tempReference =
        	        referenceCattleIntimationDetailsRepo
        	                .findByTempRefGenIdAndParentCattleIntimationGenIdAndProductTypeAndCurrentStatus(
        	                        request.getTempRefGenId(),
        	                        sourceId,
        	                        "ENGINEERING",
        	                        CommonConstants.TEMP_REFERENCE_ACTIVE
        	                )
        	                .orElseThrow(() ->
        	                        new RuntimeException(
        	                                "Invalid, already used, or non-Engineering temporary reference."
        	                        )
        	                );

            // 1. Master Record & Reference No
            CattleIntimationDetails newMaster = cloneMaster(sourceId, createdBy, request.getIntimation());
            Long newCattleIntimationGenId = newMaster.getCattleIntimationGenId();

            // 2. Engineering Field Survey Details
            cloneFieldSurvey(sourceId, newCattleIntimationGenId, createdBy);

            // 3. Engineering ESR Details & Items
            cloneEsrDetails(sourceId, newCattleIntimationGenId, createdBy);
            cloneEsrItems(sourceId, newCattleIntimationGenId);

            // 4. Preliminary Stage Common Tabs
            cloneAboutClaim(sourceId, newCattleIntimationGenId);
            cloneAboutLoss(sourceId, newCattleIntimationGenId);
            clonePolicy(sourceId, newCattleIntimationGenId, createdBy);
            cloneCommunication(sourceId, newCattleIntimationGenId);

            // 5. Engineering Assessment & Assessment Sheet
            cloneAssessment(sourceId, newCattleIntimationGenId, createdBy);
            cloneAssessmentSheet(sourceId, newCattleIntimationGenId, createdBy);

            // 6. Conclusion Stage
            cloneConclusion(sourceId, newCattleIntimationGenId, createdBy);

            // 7. Annexure Stage
            cloneAnnexure(sourceId, newCattleIntimationGenId, createdBy);

         // 8. Mark validated Engineering temporary reference as USED

            tempReference.setCurrentStatus(CommonConstants.TEMP_REFERENCE_USED);
            tempReference.setUpdatedBy(createdBy);
            tempReference.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));

            referenceCattleIntimationDetailsRepo.save(tempReference);

            // Response mapping
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("newCattleIntimationGenId", newCattleIntimationGenId);
            responseData.put("referenceNo", newMaster.getReferenceNo());

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Engineering Request Replicated Successfully");
            response.setData(responseData);

        } catch (Exception e) {
            log.error("Replication error for engineering source ID: {}. Rolling back. Error: {}", sourceId, e.getMessage(), e);
            throw e;
        }

        return response;
    }

    // =========================================================================
    // PRIVATE CLONE HELPERS FOR ENGINEERING
    // =========================================================================
    private CattleIntimationDetails cloneMaster(Long sourceId, String createdBy, CattleIntimationDetails editedIntimation) {
        CattleIntimationDetails source = cattleIntimationDetailsRepo.findById(sourceId)
                .orElseThrow(() -> new RuntimeException("Source CattleIntimationDetails record not found for ID: " + sourceId));

        CattleIntimationDetails newEntity = new CattleIntimationDetails();
        BeanUtils.copyProperties(source, newEntity,
                "cattleIntimationGenId", "referenceNo", "createdBy", "createdDtm", "updatedBy", "updatedDtm");

        String newRefNo = generateEngineeringReferenceNo(source, createdBy);
        newEntity.setReferenceNo(newRefNo);
        newEntity.setCreatedBy(createdBy);
        newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
        newEntity.setUpdatedBy(null);
        newEntity.setUpdatedDtm(null);
        newEntity.setCurrentStatus(CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED);

        if (editedIntimation != null) {
            BeanUtils.copyProperties(editedIntimation, newEntity,
                    "cattleIntimationGenId", "referenceNo", "createdBy", "createdDtm", 
                    "updatedBy", "updatedDtm", "companyGenId", "currentStatus", "latestTempRefId");
            newEntity.setReferenceNo(newRefNo);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);
            newEntity.setCurrentStatus(CommonConstants.STATUS_CATTLE_CONCLUSION_UPLOADED);
        }

        return cattleIntimationDetailsRepo.save(newEntity);
    }

    private void cloneFieldSurvey(Long sourceId, Long newId, String createdBy) {
        engineeringFieldSurveyDetailsRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            EngineeringFieldSurveyDetails newEntity = new EngineeringFieldSurveyDetails();
            BeanUtils.copyProperties(source, newEntity,
                    "engineeringFieldSurveyGenId", "cattleIntimationGenId", "createdBy", "createdDtm", "updatedBy", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);

            engineeringFieldSurveyDetailsRepo.save(newEntity);
        });
    }

    private void cloneEsrDetails(Long sourceId, Long newId, String createdBy) {
        engineeringEsrDetailsRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            EngineeringEsrDetails newEntity = new EngineeringEsrDetails();
            BeanUtils.copyProperties(source, newEntity,
                    "id", "cattleIntimationGenId", "createdBy", "createdDtm", "updatedBy", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);

            engineeringEsrDetailsRepo.save(newEntity);
        });
    }

    private void cloneEsrItems(Long sourceId, Long newId) {
        List<EngineeringEsrItem> sourceItems = engineeringEsrItemRepo.findByCattleIntimationGenId(sourceId);
        if (sourceItems != null && !sourceItems.isEmpty()) {
            for (EngineeringEsrItem item : sourceItems) {
                EngineeringEsrItem newItem = new EngineeringEsrItem();
                BeanUtils.copyProperties(item, newItem, "id", "cattleIntimationGenId");
                newItem.setCattleIntimationGenId(newId);
                engineeringEsrItemRepo.save(newItem);
            }
        }
    }

    private void cloneAssessment(Long sourceId, Long newId, String createdBy) {
        engineeringAssessmentDetailsRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            EngineeringAssessment newEntity = new EngineeringAssessment();
            BeanUtils.copyProperties(source, newEntity,
                    "engineeringAssessmentGenId", "cattleIntimationGenId", "createdBy", "createdDtm", "updatedBy", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);

            engineeringAssessmentDetailsRepo.save(newEntity);
        });
    }

    private void cloneAssessmentSheet(Long sourceId, Long newId, String createdBy) {
        EngineeringAssessmentSheet source = engineeringAssessmentSheetRepo.findByCattleIntimationGenId(sourceId);
        if (source != null) {
            EngineeringAssessmentSheet newEntity = new EngineeringAssessmentSheet();
            BeanUtils.copyProperties(source, newEntity,
                    "id", "cattleIntimationGenId", "createdBy", "createdDtm", "updatedBy", "updatedDtm");

            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);

            engineeringAssessmentSheetRepo.save(newEntity);
        }
    }

    private void cloneAboutClaim(Long sourceId, Long newId) {
        aboutClaimRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            AboutClaim newEntity = new AboutClaim();
            BeanUtils.copyProperties(source, newEntity, "aboutClaimGenId", "cattleIntimationGenId", "createdDtm", "updatedDtm");
            newEntity.setCattleIntimationGenId(newId);
            aboutClaimRepo.save(newEntity);
        });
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

    private void cloneAboutLoss(Long sourceId, Long newId) {
        aboutLossRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            AboutLoss newEntity = new AboutLoss();
            BeanUtils.copyProperties(source, newEntity, "aboutLossGenId", "cattleIntimationGenId", "createdDtm", "updatedDtm");
            newEntity.setCattleIntimationGenId(newId);
            aboutLossRepo.save(newEntity);
        });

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
            BeanUtils.copyProperties(source, newEntity, "cattleConclusionGenId", "cattleIntimationGenId", "createdDtm", "updatedDtm");
            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            newEntity.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newEntity.setUpdatedBy(null);
            newEntity.setUpdatedDtm(null);
            cattleConclusionRepo.save(newEntity);
        });
    }

    private void cloneAnnexure(Long sourceId, Long newId, String createdBy) {
        annexureCoverPageRepo.findByCattleIntimationGenId(sourceId).ifPresent(source -> {
            AnnexureCoverPage newEntity = new AnnexureCoverPage();
            BeanUtils.copyProperties(source, newEntity, "annexureCoverPageGenId", "cattleIntimationGenId", "createdDtm", "updatedDtm");
            newEntity.setCattleIntimationGenId(newId);
            newEntity.setCreatedBy(createdBy);
            annexureCoverPageRepo.save(newEntity);
        });

        CattleAnnexureChecklist checklist = cattleAnnexureChecklistRepo.findByCattleIntimationGenId(sourceId);
        if (checklist != null) {
            CattleAnnexureChecklist newChecklist = new CattleAnnexureChecklist();
            BeanUtils.copyProperties(checklist, newChecklist, "cattleAnnexureChecklistGenId", "cattleIntimationGenId", "createdDtm", "updatedDtm");
            newChecklist.setCattleIntimationGenId(newId);
            newChecklist.setCreatedBy(createdBy);
            newChecklist.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
            newChecklist.setUpdatedBy(null);
            newChecklist.setUpdatedDtm(null);
            cattleAnnexureChecklistRepo.save(newChecklist);
        }
    }

    private String generateEngineeringReferenceNo(CattleIntimationDetails sourceEntity, String actor) {
        String referenceNo = "";
        try {
            LocalDate today = LocalDate.now();
            int startYear = today.getMonthValue() >= 4 ? today.getYear() : today.getYear() - 1;
            int endYear = startYear + 1;
            String financialYear = startYear + "-" + String.format("%02d", endYear % 100);

            ReferenceNoCounter counter = referenceNoCounterRepo.findByCreatedBy(sourceEntity.getCompanyGenId());
            if (counter != null) {
                int currentYear = Calendar.getInstance().get(Calendar.YEAR);
                Timestamp march31End = Timestamp.valueOf(currentYear + "-03-31 23:59:59");
                Timestamp now = new Timestamp(System.currentTimeMillis());

                if (counter.getUpdatedDtm() != null && !counter.getUpdatedDtm().after(march31End) && now.after(march31End)) {
                    counter.setCounter(1);
                } else {
                    counter.setCounter(counter.getCounter() + 1);
                }

                referenceNo = counter.getRegCode() + "/" + counter.getRegAbbreviation() + "/" + financialYear + "/0" + counter.getCounter();
                counter.setUpdatedDtm(now);
                counter.setUpdatedBy(actor);
                referenceNoCounterRepo.save(counter);
            } else {
                throw new RuntimeException("ReferenceNoCounter configuration missing for CompanyGenId: " + sourceEntity.getCompanyGenId());
            }
        } catch (Exception e) {
            log.error("Error generating ReferenceNo: {}", e.getMessage(), e);
            throw e;
        }
        return referenceNo;
    }

    

    
  //kishore end
}
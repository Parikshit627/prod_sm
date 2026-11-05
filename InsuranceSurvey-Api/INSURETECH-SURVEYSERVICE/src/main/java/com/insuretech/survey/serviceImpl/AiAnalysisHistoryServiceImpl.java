package com.insuretech.survey.serviceImpl;


import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.insuretech.survey.entity.AiAnalysisHistory;
import com.insuretech.survey.model.AiAnalysisHistoryModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.repo.AiAnalysisHistoryRepo;
import com.insuretech.survey.service.AiAnalysisHistoryService;

import jakarta.persistence.criteria.Predicate;

@Service
public class AiAnalysisHistoryServiceImpl extends AbstractMasterRepository implements AiAnalysisHistoryService {

    private static final Logger log = LoggerFactory.getLogger(AiAnalysisHistoryServiceImpl.class);

    private static final List<String> VALID_AI_TYPES = Arrays.asList(
            "RC", "DL", "POLICY", "DAMAGE", "WINDSHIELD"
    );

    @Autowired
    private AiAnalysisHistoryRepo aiAnalysisHistoryRepo;

    @Override
    public ResponseModel saveAiAnalysisHistory(AiAnalysisHistoryModel model, String authCompanyGenId) {
        String methodName = "saveAiAnalysisHistory";
        ResponseModel response = new ResponseModel();

        try {
            log.info("Request : Saving AI analysis history for referenceNo: {}, aiType: {}, Method Name: {}, Class: {}",
                    model.getReferenceNo(), model.getAiType(), methodName, this.getClass().getName());

            // 1. Validate payload presence
            if (model == null) {
                response.setMessage("Invalid request body");
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                return response;
            }

            // 2. Validate AI Type against allowed values
            if (model.getAiType() == null || !VALID_AI_TYPES.contains(model.getAiType().trim().toUpperCase())) {
                response.setMessage("Invalid aiType. Allowed values: RC, DL, POLICY, DAMAGE, WINDSHIELD");
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                return response;
            }

            // 3. Authorization check: Enforce company identity from caller context if provided
            if (authCompanyGenId != null && !authCompanyGenId.trim().isEmpty()) {
                if (model.getCompanyGenId() != null && !authCompanyGenId.equalsIgnoreCase(model.getCompanyGenId())) {
                    log.warn("Unauthorized attempt: caller company {} attempted to save record under company {}",
                            authCompanyGenId, model.getCompanyGenId());
                    response.setMessage("Unauthorized: Company mismatch");
                    response.setHttpStatus(HttpStatus.FORBIDDEN);
                    return response;
                }
                model.setCompanyGenId(authCompanyGenId);
            }

            // 4. Validate complete response JSON preservation
            if (model.getResponseJson() == null || model.getResponseJson().isNull()) {
                response.setMessage("Invalid responseJson: complete AI response must be provided");
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                return response;
            }

            // 5. Map to Entity
            AiAnalysisHistory entity = new AiAnalysisHistory();
            entity.setCompanyGenId(model.getCompanyGenId());
            entity.setInsuranceGenId(model.getInsuranceGenId());
            entity.setReferenceNo(model.getReferenceNo());
            entity.setVehicleNo(model.getVehicleNo());
            entity.setAiType(model.getAiType().trim().toUpperCase());
            entity.setWorkflowName(model.getWorkflowName());
            entity.setRequestSessionId(model.getRequestSessionId());
            entity.setSourceFilename(model.getSourceFilename());
            entity.setRequestPayload(model.getRequestPayload());
            entity.setResponseJson(model.getResponseJson());
            entity.setModelName(model.getModelName());
            entity.setModelVersion(model.getModelVersion());
            entity.setStatus(model.getStatus() != null ? model.getStatus() : "SUCCESS");
            entity.setErrorMessage(model.getErrorMessage());
            entity.setProcessingTimeMs(model.getProcessingTimeMs());
            entity.setCreatedBy(model.getCreatedBy() != null ? model.getCreatedBy() : model.getCompanyGenId());
            entity.setCreatedAt(new Timestamp(System.currentTimeMillis()));

            AiAnalysisHistory savedEntity = aiAnalysisHistoryRepo.save(entity);

            // 6. Return response
            model.setAnalysisId(savedEntity.getAnalysisId());
            model.setCreatedAt(savedEntity.getCreatedAt());

            response.setData(model);
            response.setMessage("AI analysis history saved successfully");
            response.setHttpStatus(HttpStatus.OK);

            log.info("Response : AI analysis history saved successfully with analysisId: {}", savedEntity.getAnalysisId());

        } catch (Exception e) {
            log.error("An error occurred while saving AI analysis history: {}", e.getMessage(), e);
            response.setMessage("Internal server error occurred while saving AI analysis history");
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        }

        return response;
    }

    @Override
    public ResponseModel getAiAnalysisHistory(String referenceNo, String companyGenId, Long insuranceGenId, String aiType, String authCompanyGenId) {
        String methodName = "getAiAnalysisHistory";
        ResponseModel response = new ResponseModel();

        try {
            log.info("Request : Fetching AI analysis history for referenceNo: {}, companyGenId: {}, insuranceGenId: {}, aiType: {}, Method Name: {}, Class: {}",
                    referenceNo, companyGenId, insuranceGenId, aiType, methodName, this.getClass().getName());

            // 1. Mandatory filter check: Reject request if no filters are provided
            boolean hasReferenceNo = referenceNo != null && !referenceNo.trim().isEmpty();
            boolean hasCompanyGenId = companyGenId != null && !companyGenId.trim().isEmpty();
            boolean hasInsuranceGenId = insuranceGenId != null && insuranceGenId > 0;
            boolean hasAiType = aiType != null && !aiType.trim().isEmpty();

            if (!hasReferenceNo && !hasCompanyGenId && !hasInsuranceGenId && !hasAiType) {
                response.setMessage("At least one search filter must be supplied (referenceNo, companyGenId, insuranceGenId, aiType)");
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                return response;
            }

            // 2. Validate aiType if present
            if (hasAiType && !VALID_AI_TYPES.contains(aiType.trim().toUpperCase())) {
                response.setMessage("Invalid aiType filter. Allowed values: RC, DL, POLICY, DAMAGE, WINDSHIELD");
                response.setHttpStatus(HttpStatus.BAD_REQUEST);
                return response;
            }

            // 3. Authorization check on company
            final String effectiveCompanyId;
            if (authCompanyGenId != null && !authCompanyGenId.trim().isEmpty()) {
                if (hasCompanyGenId && !authCompanyGenId.equalsIgnoreCase(companyGenId)) {
                    log.warn("Unauthorized filter attempt: caller company {} requested records for company {}",
                            authCompanyGenId, companyGenId);
                    response.setMessage("Unauthorized: Company access denied");
                    response.setHttpStatus(HttpStatus.FORBIDDEN);
                    return response;
                }
                effectiveCompanyId = authCompanyGenId;
            } else {
                effectiveCompanyId = companyGenId;
            }

            // 4. Build dynamic JPA Specification for AND-filtering
            Specification<AiAnalysisHistory> spec = (root, query, criteriaBuilder) -> {
                List<Predicate> predicates = new ArrayList<>();

                if (hasReferenceNo) {
                    predicates.add(criteriaBuilder.equal(root.get("referenceNo"), referenceNo.trim()));
                }
                if (effectiveCompanyId != null && !effectiveCompanyId.trim().isEmpty()) {
                    predicates.add(criteriaBuilder.equal(root.get("companyGenId"), effectiveCompanyId.trim()));
                }
                if (hasInsuranceGenId) {
                    predicates.add(criteriaBuilder.equal(root.get("insuranceGenId"), insuranceGenId));
                }
                if (hasAiType) {
                    predicates.add(criteriaBuilder.equal(root.get("aiType"), aiType.trim().toUpperCase()));
                }

                query.orderBy(criteriaBuilder.desc(root.get("createdAt")));
                return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
            };

            List<AiAnalysisHistory> records = aiAnalysisHistoryRepo.findAll(spec);

            if (records != null && !records.isEmpty()) {
                List<AiAnalysisHistoryModel> resultList = new ArrayList<>();
                for (AiAnalysisHistory item : records) {
                    AiAnalysisHistoryModel dto = new AiAnalysisHistoryModel();
                    dto.setAnalysisId(item.getAnalysisId());
                    dto.setCompanyGenId(item.getCompanyGenId());
                    dto.setInsuranceGenId(item.getInsuranceGenId());
                    dto.setReferenceNo(item.getReferenceNo());
                    dto.setVehicleNo(item.getVehicleNo());
                    dto.setAiType(item.getAiType());
                    dto.setWorkflowName(item.getWorkflowName());
                    dto.setRequestSessionId(item.getRequestSessionId());
                    dto.setSourceFilename(item.getSourceFilename());
                    dto.setRequestPayload(item.getRequestPayload());
                    dto.setResponseJson(item.getResponseJson());
                    dto.setModelName(item.getModelName());
                    dto.setModelVersion(item.getModelVersion());
                    dto.setStatus(item.getStatus());
                    dto.setErrorMessage(item.getErrorMessage());
                    dto.setProcessingTimeMs(item.getProcessingTimeMs());
                    dto.setCreatedBy(item.getCreatedBy());
                    dto.setCreatedAt(item.getCreatedAt());
                    resultList.add(dto);
                }

                response.setData(resultList);
                response.setMessage("AI analysis history fetched successfully");
                response.setHttpStatus(HttpStatus.OK);
                log.info("Response : Successfully fetched {} history records", resultList.size());
            } else {
                response.setMessage("No AI analysis history found for the given criteria");
                response.setHttpStatus(HttpStatus.NOT_FOUND);
                log.info("Response : No records found matching the given filters");
            }

        } catch (Exception e) {
            log.error("An error occurred while fetching AI analysis history: {}", e.getMessage(), e);
            response.setMessage("Internal server error occurred while retrieving AI analysis history");
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        }

        return response;
    }
}
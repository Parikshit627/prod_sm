package com.misc.fire.serviceImpl;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.misc.common.model.MiscIntimationSnapshot;
import com.misc.common.service.MiscIntimationGateway;
import com.misc.fire.constant.FireConstants;
import com.misc.fire.entity.FireCase;
import com.misc.fire.entity.FireCaseActivityLog;
import com.misc.fire.entity.FireCaseAnswer;
import com.misc.fire.entity.FireConclusion;
import com.misc.fire.entity.FireFieldSurveyDetails;
import com.misc.fire.model.FireAnswerUpsertModel;
import com.misc.fire.model.FireCaseModel;
import com.misc.fire.model.FireFieldSurveyModel;
import com.misc.fire.repo.FireCaseActivityLogRepo;
import com.misc.fire.repo.FireCaseAnswerRepo;
import com.misc.fire.repo.FireCaseRepo;
import com.misc.fire.repo.FireConclusionRepo;
import com.misc.fire.repo.FireFieldSurveyDetailsRepo;
import com.misc.fire.repo.FireAssessmentRepo;
import com.misc.fire.service.FireSurveyService;
import com.misc.model.ResponseModel;


@Service
public class FireSurveyServiceImpl implements FireSurveyService {

    private static final Logger log = LoggerFactory.getLogger(FireSurveyServiceImpl.class);

    @Autowired
    private FireCaseRepo caseRepo;
    @Autowired
    private FireCaseAnswerRepo answerRepo;
    @Autowired
    private FireCaseActivityLogRepo activityLogRepo;
    @Autowired
    private FireFieldSurveyDetailsRepo fieldSurveyRepo;
    @Autowired
    private FireConclusionRepo conclusionRepo;
    @Autowired
    private FireAssessmentRepo assessmentRepo;
    @Autowired
    private MiscIntimationGateway intimationGateway;
    @Autowired
    private ObjectMapper objectMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel getOrCreateCase(FireCaseModel model) {
        ResponseModel response = new ResponseModel();
        if (model == null || model.getIntimationGenId() == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("intimationGenId is required");
            return response;
        }
        try {
            FireCase fireCase = caseRepo.findByIntimationGenId(model.getIntimationGenId())
                    .orElseGet(() -> createFromIntimation(model));
            if (model.getReferenceNo() != null && !model.getReferenceNo().isBlank()) {
                fireCase.setReferenceNo(model.getReferenceNo());
            }
            if (model.getCompanyGenId() != null && !model.getCompanyGenId().isBlank()) {
                fireCase.setCompanyGenId(model.getCompanyGenId());
            }
            if (model.getClaimRefNo() != null) fireCase.setClaimRefNo(model.getClaimRefNo());
            if (model.getInsuredName() != null) fireCase.setInsuredName(model.getInsuredName());
            if (model.getPolicyNo() != null) fireCase.setPolicyNo(model.getPolicyNo());
            if (model.getSumInsured() != null) fireCase.setSumInsured(model.getSumInsured());
            if (model.getOccupancy() != null) fireCase.setOccupancy(model.getOccupancy());
            if (model.getPerilDeclared() != null) fireCase.setPerilDeclared(model.getPerilDeclared());
            if (model.getDateOfLoss() != null) fireCase.setDateOfLoss(model.getDateOfLoss());
            if (model.getDateOfIntimation() != null) fireCase.setDateOfIntimation(model.getDateOfIntimation());
            fireCase.setUpdatedAt(now());
            if (fireCase.getUpdatedBy() == null) {
                fireCase.setUpdatedBy(model.getCreatedBy());
            }
            FireCase saved = caseRepo.save(fireCase);
            raiseStatus(saved.getIntimationGenId(), FireConstants.STATUS_FIRE_INTIMATION_SAVED);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire case fetched successfully");
            response.setData(toCaseModel(saved));
        } catch (Exception e) {
            log.error("Error creating/fetching fire case: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to create/fetch fire case: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel getCaseByIntimation(Long intimationGenId) {
        ResponseModel response = new ResponseModel();
        if (intimationGenId == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("intimationGenId is required");
            return response;
        }
        try {
            if (intimationGateway.find(intimationGenId).isEmpty()) {
                response.setHttpStatus(HttpStatus.NOT_FOUND);
                response.setMessage("Intimation not found: " + intimationGenId);
                return response;
            }
            FireCase fireCase = requireCase(intimationGenId);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire case fetched successfully");
            response.setData(toCaseModel(fireCase));
        } catch (Exception e) {
            log.error("Error fetching fire case by intimation {}: {}", intimationGenId, e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to fetch fire case: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel upsertAnswers(FireAnswerUpsertModel request) {
        ResponseModel response = new ResponseModel();
        if (request == null || (request.getCaseId() == null && request.getIntimationGenId() == null)) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("caseId or intimationGenId is required");
            return response;
        }
        try {
            FireCase fireCase = request.getCaseId() != null
                    ? caseRepo.findById(request.getCaseId())
                            .orElseThrow(() -> new RuntimeException("Fire case not found: " + request.getCaseId()))
                    : requireCase(request.getIntimationGenId());

            Timestamp now = now();
            int savedCount = 0;
            if (request.getAnswers() != null && !request.getAnswers().isEmpty()) {
                Map<String, FireCaseAnswer> existing = new HashMap<>();
                for (FireCaseAnswer answer : answerRepo.findByCaseId(fireCase.getId())) {
                    existing.put(answer.getFieldId(), answer);
                }
                List<FireCaseAnswer> changeSet = new ArrayList<>();
                for (FireAnswerUpsertModel.Entry entry : request.getAnswers()) {
                    if (entry == null || entry.getFieldId() == null || entry.getFieldId().isBlank()) {
                        continue;
                    }
                    FireCaseAnswer answer = existing.get(entry.getFieldId());
                    if (answer == null) {
                        answer = new FireCaseAnswer();
                    }
                    String oldValue = answer.getValueText();
                    answer.setCaseId(fireCase.getId());
                    answer.setFieldId(entry.getFieldId());
                    answer.setValueText(entry.getValueText());
                    answer.setValueJson(parseJson(entry.getValueJson()));
                    answer.setValueNumeric(parseNumeric(entry.getValueText()));
                    answer.setSectionKey(entry.getSectionKey());
                    answer.setFieldLabel(entry.getLabel());
                    answer.setAnsweredVia(request.getAnsweredVia() != null ? request.getAnsweredVia() : "file");
                    answer.setAnsweredBy(request.getAnsweredBy());
                    answer.setAnsweredAt(answer.getAnsweredAt() != null ? answer.getAnsweredAt() : now);
                    answer.setUpdatedAt(now);
                    changeSet.add(answer);
                    existing.put(entry.getFieldId(), answer);
                    savedCount++;
                    if (!java.util.Objects.equals(oldValue, entry.getValueText())) {
                        writeAudit(fireCase.getId(), request.getAnsweredBy(), "field_answered",
                                entry.getFieldId(), oldValue, entry.getValueText());
                    }
                }
                answerRepo.saveAll(changeSet);
            }

            if (request.getStage() != null) fireCase.setStage(request.getStage());
            if (request.getSubmitted() != null) fireCase.setSubmitted(request.getSubmitted());
            if (request.getInterviewMode() != null) fireCase.setInterviewMode(request.getInterviewMode());
            if (request.getManualOverride() != null) fireCase.setManualOverride(request.getManualOverride());
            if (request.getPrimaryPeril() != null) fireCase.setPrimaryPeril(request.getPrimaryPeril());
            if (request.getSecondaryPeril() != null) fireCase.setSecondaryPeril(request.getSecondaryPeril());
            if (request.getPolicyForm() != null) fireCase.setPolicyForm(request.getPolicyForm());
            if (request.getCompletionPercent() != null) {
                fireCase.setCompletionPercent(request.getCompletionPercent());
            } else {
                fireCase.setCompletionPercent(Math.min(100, answerRepo.findByCaseId(fireCase.getId()).size() * 100 / 60));
            }
            fireCase.setUpdatedAt(now);
            fireCase.setUpdatedBy(request.getAnsweredBy());
            caseRepo.save(fireCase);

            if (Boolean.TRUE.equals(request.getSubmitted())) {
                raiseStatus(fireCase.getIntimationGenId(), FireConstants.STATUS_FIRE_FIELD_SURVEY_SAVED);
            }

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage(savedCount + " answer(s) saved successfully");
            response.setData(toCaseModel(fireCase));
        } catch (Exception e) {
            log.error("Error upserting fire answers: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to save fire answers: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getAnswers(Long caseId) {
        ResponseModel response = new ResponseModel();
        try {
            List<FireCaseAnswer> answers = answerRepo.findByCaseId(caseId);
            Map<String, Object> values = new LinkedHashMap<>();
            for (FireCaseAnswer answer : answers) {
                values.put(answer.getFieldId(), answer.getValueJson() != null
                        ? answer.getValueJson() : answer.getValueText());
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Answers fetched successfully");
            response.setData(values);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to fetch answers: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getProgress(Long caseId) {
        ResponseModel response = new ResponseModel();
        try {
            List<FireCaseAnswer> answers = answerRepo.findByCaseId(caseId);
            Map<String, Object> progress = new HashMap<>();
            progress.put("answeredFields", answers.size());
            progress.put("percent", Math.min(100, answers.size() * 100 / 60));
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Progress computed successfully");
            response.setData(progress);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to compute progress: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getActivityLog(Long caseId) {
        ResponseModel response = new ResponseModel();
        try {
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Activity log fetched successfully");
            response.setData(activityLogRepo.findByCaseIdOrderByOccurredAtDesc(caseId));
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to fetch activity log: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel submitCase(Long caseId, String actor) {
        ResponseModel response = new ResponseModel();
        try {
            FireCase fireCase = caseRepo.findById(caseId)
                    .orElseThrow(() -> new RuntimeException("Fire case not found: " + caseId));
            fireCase.setSubmitted(true);
            fireCase.setStage("advanced");
            fireCase.setStatus(FireConstants.CASE_STATUS_DRAFT);
            fireCase.setUpdatedAt(now());
            fireCase.setUpdatedBy(actor);
            caseRepo.save(fireCase);
            raiseStatus(fireCase.getIntimationGenId(), FireConstants.STATUS_FIRE_FIELD_SURVEY_SAVED);
            writeAudit(caseId, actor, "field_survey_submitted", null, null, null);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Field survey submitted successfully");
            response.setData(toCaseModel(fireCase));
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to submit field survey: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveFieldSurvey(FireFieldSurveyModel model) {
        ResponseModel response = new ResponseModel();
        if (model == null || model.getIntimationGenId() == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("intimationGenId is required");
            return response;
        }
        try {
            FireCase fireCase = requireCase(model.getIntimationGenId());
            FireFieldSurveyDetails entity = fieldSurveyRepo
                    .findByIntimationGenId(model.getIntimationGenId())
                    .orElseGet(FireFieldSurveyDetails::new);
            entity.setIntimationGenId(model.getIntimationGenId());
            entity.setReferenceNo(model.getReferenceNo() != null ? model.getReferenceNo() : fireCase.getReferenceNo());
            entity.setCompanyGenId(model.getCompanyGenId() != null ? model.getCompanyGenId() : fireCase.getCompanyGenId());
            entity.setPayload(model.getPayload());
            entity.setApplicable(model.getApplicable() == null ? Boolean.TRUE : model.getApplicable());
            Timestamp now = now();
            if (entity.getFireFieldSurveyGenId() == null) {
                entity.setCreatedBy(model.getCreatedBy());
                entity.setCreatedDtm(now);
            } else {
                entity.setUpdatedBy(model.getUpdatedBy());
                entity.setUpdatedDtm(now);
            }
            fieldSurveyRepo.save(entity);
            raiseStatus(
            	    model.getIntimationGenId(),
            	    FireConstants.STATUS_FIRE_FIELD_SURVEY_SAVED
            	);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Detailed field survey supplement saved successfully");
            response.setData(entity);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to save detailed field survey: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getFieldSurvey(Long intimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            FireFieldSurveyDetails entity = fieldSurveyRepo
                    .findByIntimationGenId(intimationGenId).orElse(null);
            if (entity == null) {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No detailed field survey found");
                return response;
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Detailed field survey fetched successfully");
            response.setData(entity);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to fetch detailed field survey: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveAnnexure(Long intimationGenId, JsonNode payload, String actor) {
        ResponseModel response = new ResponseModel();
        try {
            FireCase fireCase = requireCase(intimationGenId);
            FireCaseAnswer answer = answerRepo.findByCaseIdAndFieldId(fireCase.getId(), "FIRE_ANNEXURE")
                    .orElseGet(FireCaseAnswer::new);
            answer.setCaseId(fireCase.getId());
            answer.setFieldId("FIRE_ANNEXURE");
            answer.setValueJson(payload);
            answer.setAnsweredVia("annexure");
            answer.setAnsweredBy(actor);
            answer.setAnsweredAt(answer.getAnsweredAt() != null ? answer.getAnsweredAt() : now());
            answer.setUpdatedAt(now());
            answerRepo.save(answer);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Annexure checklist saved successfully");
            response.setData(payload);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to save annexure: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getAnnexure(Long intimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            FireCase fireCase = requireCase(intimationGenId);
            FireCaseAnswer answer = answerRepo.findByCaseIdAndFieldId(fireCase.getId(), "FIRE_ANNEXURE").orElse(null);
            if (answer == null) {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No annexure saved");
                return response;
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Annexure fetched successfully");
            response.setData(answer.getValueJson());
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to fetch annexure: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveFsr(Long intimationGenId, JsonNode payload, String actor) {
        return saveAnswerJson(intimationGenId, "FIRE_FSR", "fsr", payload, actor,
                "FSR saved successfully");
    }

    @Override
    public ResponseModel getFsr(Long intimationGenId) {
        return getAnswerJson(intimationGenId, "FIRE_FSR", "No FSR saved", "FSR fetched successfully");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveConclusionUi(Long intimationGenId, JsonNode payload, String actor) {
        ResponseModel response = saveAnswerJson(intimationGenId, "FIRE_CONCLUSION_UI", "conclusion",
                payload, actor, "Fire conclusion saved successfully");
        if (!HttpStatus.OK.equals(response.getHttpStatus())) {
            return response;
        }
        try {
            FireCase fireCase = requireCase(intimationGenId);
            FireConclusion conclusion = conclusionRepo.findByIntimationGenId(intimationGenId)
                    .orElseGet(FireConclusion::new);
            conclusion.setIntimationGenId(intimationGenId);
            conclusion.setReferenceNo(fireCase.getReferenceNo());
            conclusion.setCompanyGenId(fireCase.getCompanyGenId());
            conclusion.setSource("fire-conclusion-ui");
            if (payload.hasNonNull("observationsAndNotes")) {
                conclusion.setOverallRemarks(truncate(htmlToText(payload.get("observationsAndNotes").asText()), 3000));
            }
            if (payload.hasNonNull("proximateCauseOfLoss")) {
                conclusion.setCauseOfLoss(truncate(htmlToText(payload.get("proximateCauseOfLoss").asText()), 3000));
            }
            if (payload.hasNonNull("concludingRemarks")) {
                conclusion.setLiabilityReasons(truncate(htmlToText(payload.get("concludingRemarks").asText()), 3000));
            }
            if (payload.has("disclaimers") && payload.get("disclaimers").isObject()) {
                JsonNode d = payload.get("disclaimers");
                if (d.hasNonNull("disclosureText")) {
                    conclusion.setDeclaration(truncate(htmlToText(d.get("disclosureText").asText()), 3000));
                }
            }
            if (payload.hasNonNull("liabilityOpinion")) {
                conclusion.setLiabilityOpinion(payload.get("liabilityOpinion").asText());
            }
            if (conclusion.getLiabilityOpinion() == null || conclusion.getLiabilityOpinion().isBlank()) {
                conclusion.setLiabilityOpinion("Covered");
            }
            if (conclusion.getCauseClassification() == null || conclusion.getCauseClassification().isBlank()) {
                conclusion.setCauseClassification("Accidental / Sudden");
            }
            if (payload.hasNonNull("place")) conclusion.setPlace(payload.get("place").asText());
            if (payload.hasNonNull("reportDate")) conclusion.setReportDate(payload.get("reportDate").asText());
            if (payload.hasNonNull("amountInWords")) conclusion.setAmountInWords(payload.get("amountInWords").asText());
            if (payload.hasNonNull("netAssessment")) conclusion.setNetAssessment(payload.get("netAssessment").asDouble());
            if (conclusion.getNetAssessment() == null) {
                assessmentRepo.findByIntimationGenId(intimationGenId)
                        .ifPresent(a -> conclusion.setNetAssessment(a.getNetAssessment()));
            }
            if (conclusion.getPlace() == null || conclusion.getPlace().isBlank()) conclusion.setPlace("Place");
            if (conclusion.getReportDate() == null || conclusion.getReportDate().isBlank()) {
                conclusion.setReportDate(new java.text.SimpleDateFormat("dd/MM/yyyy").format(new java.util.Date()));
            }
            if (conclusion.getCreatedBy() == null) conclusion.setCreatedBy(actor);
            conclusion.setUpdatedBy(actor);
            Timestamp now = now();
            if (conclusion.getCreatedDtm() == null) conclusion.setCreatedDtm(now);
            conclusion.setUpdatedDtm(now);
            conclusionRepo.save(conclusion);
            raiseStatus(intimationGenId, FireConstants.STATUS_FIRE_CONCLUSION_SAVED);
        } catch (Exception e) {
            log.warn("Unable to sync Fire conclusion summary: {}", e.getMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getConclusionUi(Long intimationGenId) {
        return getAnswerJson(intimationGenId, "FIRE_CONCLUSION_UI", "No Fire conclusion UI data saved",
                "Fire conclusion fetched successfully");
    }

    private ResponseModel saveAnswerJson(Long intimationGenId, String fieldId, String via,
                                         JsonNode payload, String actor, String successMessage) {
        ResponseModel response = new ResponseModel();
        try {
            FireCase fireCase = requireCase(intimationGenId);
            FireCaseAnswer answer = answerRepo.findByCaseIdAndFieldId(fireCase.getId(), fieldId)
                    .orElseGet(FireCaseAnswer::new);
            answer.setCaseId(fireCase.getId());
            answer.setFieldId(fieldId);
            answer.setValueJson(payload);
            answer.setAnsweredVia(via);
            answer.setAnsweredBy(actor);
            answer.setAnsweredAt(answer.getAnsweredAt() != null ? answer.getAnsweredAt() : now());
            answer.setUpdatedAt(now());
            answerRepo.save(answer);
         // Update FSR status only after successful FSR save
            if ("FIRE_FSR".equals(fieldId)) {
                raiseStatus(
                    intimationGenId,
                    FireConstants.STATUS_FIRE_FSR_SAVED
                );
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage(successMessage);
            response.setData(payload);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to save " + via + ": " + e.getLocalizedMessage());
        }
        return response;
    }

    private ResponseModel getAnswerJson(Long intimationGenId, String fieldId,
                                        String emptyMessage, String successMessage) {
        ResponseModel response = new ResponseModel();
        try {
            FireCase fireCase = requireCase(intimationGenId);
            FireCaseAnswer answer = answerRepo.findByCaseIdAndFieldId(fireCase.getId(), fieldId).orElse(null);
            if (answer == null) {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage(emptyMessage);
                return response;
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage(successMessage);
            response.setData(answer.getValueJson());
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to fetch " + fieldId + ": " + e.getLocalizedMessage());
        }
        return response;
    }

    private String htmlToText(String html) {
        if (html == null) return "";
        return html.replaceAll("(?i)<br\\s*/?>", "\n")
                .replaceAll("(?i)</p>", "\n")
                .replaceAll("(?i)</li>", "\n")
                .replaceAll("<[^>]+>", "")
                .replace("&nbsp;", " ")
                .replace("&amp;", "&")
                .replace("&lt;", "<")
                .replace("&gt;", ">")
                .trim();
    }

    private String truncate(String value, int max) {
        if (value == null) return null;
        return value.length() <= max ? value : value.substring(0, max);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public FireCase requireCase(Long intimationGenId) {
        return caseRepo.findByIntimationGenId(intimationGenId)
                .orElseGet(() -> createFromIntimation(null, intimationGenId));
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void raiseStatus(Long intimationGenId, int targetStatus) {
        intimationGateway.raiseFireStatus(intimationGenId, targetStatus);
    }

    private FireCase createFromIntimation(FireCaseModel model) {
        Long intimationId = model != null ? model.getIntimationGenId() : null;
        return createFromIntimation(model, intimationId);
    }

    private FireCase createFromIntimation(FireCaseModel model, Long intimationId) {
        MiscIntimationSnapshot intimation = intimationGateway.require(intimationId);
        FireCase entity = new FireCase();
        entity.setIntimationGenId(intimationId);
        entity.setReferenceNo(intimation.getReferenceNo());
        entity.setCompanyGenId(intimation.getCompanyGenId() != null ? intimation.getCompanyGenId()
                : (model != null ? model.getCompanyGenId() : null));
        entity.setClaimRefNo(intimation.getClaimNo());
        entity.setInsuredName(intimation.getInsuredName());
        entity.setPolicyNo(intimation.getPolicyNo());
        entity.setSumInsured(intimation.getEstimatedAmount());
        entity.setOccupancy(intimation.getAssetDetail());
        entity.setPerilDeclared("Fire");
        entity.setDateOfLoss(intimation.getDateOfLoss());
        entity.setDateOfIntimation(intimation.getDateOfIntimation());
        entity.setStage("basic");
        entity.setStatus(FireConstants.CASE_STATUS_DRAFT);
        entity.setSubmitted(false);
        entity.setInterviewMode(false);
        entity.setManualOverride(false);
        entity.setCompletionPercent(0);
        entity.setVersion(0);
        entity.setCreatedAt(now());
        entity.setUpdatedAt(now());
        entity.setCreatedBy(model != null && model.getCreatedBy() != null ? model.getCreatedBy()
                : intimation.getCreatedBy());
        if (model != null) {
            if (model.getPolicyForm() != null) entity.setPolicyForm(model.getPolicyForm());
            if (model.getPrimaryPeril() != null) entity.setPrimaryPeril(model.getPrimaryPeril());
            if (model.getSecondaryPeril() != null) entity.setSecondaryPeril(model.getSecondaryPeril());
            if (model.getPerilDeclared() != null) entity.setPerilDeclared(model.getPerilDeclared());
            if (model.getOccupancy() != null) entity.setOccupancy(model.getOccupancy());
        }
        FireCase saved = caseRepo.save(entity);
        raiseStatus(intimationId, FireConstants.STATUS_FIRE_INTIMATION_SAVED);
        writeAudit(saved.getId(), saved.getCreatedBy(), "case_created", null, null, saved.getReferenceNo());
        return saved;
    }

    private FireCaseModel toCaseModel(FireCase entity) {
        FireCaseModel model = new FireCaseModel();
        model.setId(entity.getId());
        model.setIntimationGenId(entity.getIntimationGenId());
        model.setReferenceNo(entity.getReferenceNo());
        model.setCompanyGenId(entity.getCompanyGenId());
        model.setClaimRefNo(entity.getClaimRefNo());
        model.setInsuredName(entity.getInsuredName());
        model.setPolicyNo(entity.getPolicyNo());
        model.setSumInsured(entity.getSumInsured());
        model.setOccupancy(entity.getOccupancy());
        model.setPerilDeclared(entity.getPerilDeclared());
        model.setPolicyForm(entity.getPolicyForm());
        model.setPrimaryPeril(entity.getPrimaryPeril());
        model.setSecondaryPeril(entity.getSecondaryPeril());
        model.setDateOfLoss(entity.getDateOfLoss());
        model.setDateOfIntimation(entity.getDateOfIntimation());
        model.setStage(entity.getStage());
        model.setStatus(entity.getStatus());
        model.setSubmitted(entity.getSubmitted());
        model.setInterviewMode(entity.getInterviewMode());
        model.setManualOverride(entity.getManualOverride());
        model.setCompletionPercent(entity.getCompletionPercent());
        model.setAssignedSurveyorId(entity.getAssignedSurveyorId());
        model.setVersion(entity.getVersion());
        model.setCreatedAt(entity.getCreatedAt());
        model.setUpdatedAt(entity.getUpdatedAt());
        model.setCreatedBy(entity.getCreatedBy());
        model.setUpdatedBy(entity.getUpdatedBy());

        Map<String, Object> answers = new LinkedHashMap<>();
        Map<String, Object> checklists = new LinkedHashMap<>();
        Map<String, Object> dynRows = new LinkedHashMap<>();
        for (FireCaseAnswer answer : answerRepo.findByCaseId(entity.getId())) {
            Object value = answer.getValueJson() != null ? answer.getValueJson() : answer.getValueText();
            String fieldId = answer.getFieldId();
            answers.put(fieldId, value);
            if (fieldId != null && (fieldId.startsWith("AO") || fieldId.startsWith("EC") || fieldId.startsWith("GC"))) {
                checklists.put(fieldId, value);
            }
            if (answer.getValueJson() != null && answer.getValueJson().isArray()) {
                dynRows.put(fieldId, value);
            }
        }
        model.setAnswers(answers);
        model.setChecklists(checklists);
        model.setDynRows(dynRows);
        return model;
    }

    private JsonNode parseJson(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return objectMapper.readTree(value);
        } catch (Exception e) {
            return null;
        }
    }

    private BigDecimal parseNumeric(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return new BigDecimal(value.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private void writeAudit(Long caseId, String actor, String action, String fieldId, String oldValue, String newValue) {
        try {
            FireCaseActivityLog audit = new FireCaseActivityLog();
            audit.setCaseId(caseId);
            audit.setActorId(actor);
            audit.setAction(action);
            audit.setFieldId(fieldId);
            audit.setOldValue(oldValue);
            audit.setNewValue(newValue);
            audit.setOccurredAt(now());
            activityLogRepo.save(audit);
        } catch (Exception e) {
            log.warn("Unable to write fire activity log for case {}: {}", caseId, e.getMessage());
        }
    }

    private Timestamp now() {
        return new Timestamp(System.currentTimeMillis());
    }

    /** Internal helper for other fire services. */
    public List<FireCaseAnswer> answers(Long caseId) {
        return new ArrayList<>(answerRepo.findByCaseId(caseId));
    }
}




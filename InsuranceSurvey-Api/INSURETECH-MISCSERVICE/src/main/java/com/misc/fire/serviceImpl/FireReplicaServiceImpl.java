package com.misc.fire.serviceImpl;

import java.sql.Timestamp;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.misc.common.model.MiscIntimationCloneResult;
import com.misc.common.service.MiscIntimationReplicaGateway;
import com.misc.fire.constant.FireConstants;
import com.misc.fire.entity.FireAboutClaim;
import com.misc.fire.entity.FireAboutLoss;
import com.misc.fire.entity.FireAboutLossLor;
import com.misc.fire.entity.FireAboutPolicy;
import com.misc.fire.entity.FireAssessment;
import com.misc.fire.entity.FireCase;
import com.misc.fire.entity.FireCaseAnswer;
import com.misc.fire.entity.FireConclusion;
import com.misc.fire.entity.FireFieldSurveyDetails;
import com.misc.fire.model.FireReplicaRequest;
import com.misc.fire.repo.FireAboutClaimRepo;
import com.misc.fire.repo.FireAboutLossLorRepo;
import com.misc.fire.repo.FireAboutLossRepo;
import com.misc.fire.repo.FireAboutPolicyRepo;
import com.misc.fire.repo.FireAssessmentRepo;
import com.misc.fire.repo.FireCaseAnswerRepo;
import com.misc.fire.repo.FireCaseRepo;
import com.misc.fire.repo.FireConclusionRepo;
import com.misc.fire.repo.FireFieldSurveyDetailsRepo;
import com.misc.fire.service.FireReplicaService;
import com.misc.model.ResponseModel;

@Service
public class FireReplicaServiceImpl implements FireReplicaService {

    private static final Logger log = LoggerFactory.getLogger(FireReplicaServiceImpl.class);
    private static final String PRODUCT_TYPE = "FIRE";
    private static final String NON_MOTOR_TYPE = "fire";

    @Autowired
    private MiscIntimationReplicaGateway intimationReplicaGateway;
    @Autowired
    private FireCaseRepo caseRepo;
    @Autowired
    private FireCaseAnswerRepo answerRepo;
    @Autowired
    private FireFieldSurveyDetailsRepo supplementRepo;
    @Autowired
    private FireAssessmentRepo assessmentRepo;
    @Autowired
    private FireConclusionRepo conclusionRepo;
    @Autowired
    private FireAboutClaimRepo fireAboutClaimRepo;
    @Autowired
    private FireAboutPolicyRepo fireAboutPolicyRepo;
    @Autowired
    private FireAboutLossRepo fireAboutLossRepo;
    @Autowired
    private FireAboutLossLorRepo fireAboutLossLorRepo;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel createTempReplica(FireReplicaRequest request) {
        ResponseModel response = new ResponseModel();
        if (request == null || request.getIntimationGenId() == null
                || request.getCreatedBy() == null || request.getCreatedBy().isBlank()) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("intimationGenId and createdBy are required");
            return response;
        }
        try {
            MiscIntimationCloneResult temp = intimationReplicaGateway.createTempReference(
                    request.getIntimationGenId(), PRODUCT_TYPE, NON_MOTOR_TYPE, request.getCreatedBy());
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Temporary Fire reference created successfully");
            response.setData(toMap(temp));
        } catch (Exception e) {
            log.error("Error creating fire temp replica: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to create temporary Fire reference: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getTempReplicas(Long parentIntimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            List<Map<String, Object>> items = intimationReplicaGateway
                    .listTempReferences(parentIntimationGenId, PRODUCT_TYPE)
                    .stream().map(this::toMap).toList();
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Temporary Fire references fetched successfully");
            response.setData(items);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Failed to fetch temporary Fire references: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel replicate(FireReplicaRequest request) {
        ResponseModel response = new ResponseModel();
        if (request == null || request.getIntimationGenId() == null
                || request.getTempRefGenId() == null || request.getCreatedBy() == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("intimationGenId, tempRefGenId and createdBy are required");
            return response;
        }
        try {
            MiscIntimationCloneResult clone = intimationReplicaGateway.cloneIntimation(
                    request.getIntimationGenId(), request.getTempRefGenId(), PRODUCT_TYPE,
                    NON_MOTOR_TYPE, request.getCreatedBy(), request.getIntimation());

            cloneFireCase(request.getIntimationGenId(), clone.getIntimationGenId(),
                    clone.getReferenceNo(), clone.getCompanyGenId(), request.getCreatedBy());
            clonePreliminary(request.getIntimationGenId(), clone.getIntimationGenId());

            Map<String, Object> data = new LinkedHashMap<>();
            data.put("newIntimationGenId", clone.getIntimationGenId());
            data.put("referenceNo", clone.getReferenceNo());
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire request replicated successfully");
            response.setData(data);
        } catch (Exception e) {
            log.error("Error replicating fire case: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Fire replication failed: " + e.getLocalizedMessage());
        }
        return response;
    }

    private void cloneFireCase(Long sourceId, Long newId, String referenceNo, String companyGenId, String actor) {
        FireCase source = caseRepo.findByIntimationGenId(sourceId).orElse(null);
        if (source == null) {
            return;
        }
        FireCase target = new FireCase();
        BeanUtils.copyProperties(source, target, "id", "intimationGenId", "createdAt",
                "updatedAt", "createdBy", "updatedBy");
        target.setIntimationGenId(newId);
        target.setReferenceNo(referenceNo);
        target.setCompanyGenId(companyGenId);
        target.setStatus(FireConstants.CASE_STATUS_DRAFT);
        target.setSubmitted(false);
        target.setCompletionPercent(source.getCompletionPercent());
        target.setVersion(0);
        target.setCreatedAt(now());
        target.setUpdatedAt(now());
        target.setCreatedBy(actor);
        FireCase savedCase = caseRepo.save(target);

        List<FireCaseAnswer> answers = answerRepo.findByCaseId(source.getId());
        for (FireCaseAnswer answer : answers) {
            FireCaseAnswer copy = new FireCaseAnswer();
            BeanUtils.copyProperties(answer, copy, "id", "caseId", "answeredAt", "updatedAt");
            copy.setCaseId(savedCase.getId());
            copy.setAnsweredAt(now());
            copy.setUpdatedAt(now());
            answerRepo.save(copy);
        }
        supplementRepo.findByIntimationGenId(sourceId).ifPresent(sourceSupplement -> {
            FireFieldSurveyDetails copy = new FireFieldSurveyDetails();
            BeanUtils.copyProperties(sourceSupplement, copy, "fireFieldSurveyGenId", "intimationGenId",
                    "createdDtm", "updatedDtm");
            copy.setIntimationGenId(newId);
            copy.setReferenceNo(referenceNo);
            copy.setCreatedBy(actor);
            copy.setCreatedDtm(now());
            supplementRepo.save(copy);
        });
        assessmentRepo.findByIntimationGenId(sourceId).ifPresent(sourceAssessment -> {
            FireAssessment copy = new FireAssessment();
            BeanUtils.copyProperties(sourceAssessment, copy, "fireAssessmentGenId", "intimationGenId",
                    "createdDtm", "updatedDtm");
            copy.setIntimationGenId(newId);
            copy.setReferenceNo(referenceNo);
            copy.setCreatedBy(actor);
            copy.setCreatedDtm(now());
            assessmentRepo.save(copy);
        });
        conclusionRepo.findByIntimationGenId(sourceId).ifPresent(sourceConclusion -> {
            FireConclusion copy = new FireConclusion();
            BeanUtils.copyProperties(sourceConclusion, copy, "fireConclusionGenId", "intimationGenId",
                    "createdDtm", "updatedDtm");
            copy.setIntimationGenId(newId);
            copy.setReferenceNo(referenceNo);
            copy.setCreatedBy(actor);
            copy.setCreatedDtm(now());
            conclusionRepo.save(copy);
        });
    }

    private void clonePreliminary(Long sourceId, Long newId) {
        fireAboutClaimRepo.findByIntimationGenId(sourceId).ifPresent(source -> {
            FireAboutClaim copy = new FireAboutClaim();
            BeanUtils.copyProperties(source, copy, "fireAboutClaimGenId", "intimationGenId",
                    "createdAt", "updatedAt");
            copy.setIntimationGenId(newId);
            copy.setCreatedAt(now());
            fireAboutClaimRepo.save(copy);
        });
        fireAboutPolicyRepo.findByIntimationGenId(sourceId).ifPresent(source -> {
            FireAboutPolicy copy = new FireAboutPolicy();
            BeanUtils.copyProperties(source, copy, "fireAboutPolicyGenId", "intimationGenId",
                    "createdAt", "updatedAt");
            copy.setIntimationGenId(newId);
            copy.setCreatedAt(now());
            fireAboutPolicyRepo.save(copy);
        });
        fireAboutLossRepo.findByIntimationGenId(sourceId).ifPresent(source -> {
            FireAboutLoss copy = new FireAboutLoss();
            BeanUtils.copyProperties(source, copy, "fireAboutLossGenId", "intimationGenId",
                    "createdAt", "updatedAt");
            copy.setIntimationGenId(newId);
            copy.setCreatedAt(now());
            fireAboutLossRepo.save(copy);
            for (FireAboutLossLor lor : fireAboutLossLorRepo.findByIntimationGenId(sourceId)) {
                FireAboutLossLor lorCopy = new FireAboutLossLor();
                BeanUtils.copyProperties(lor, lorCopy, "fireAboutLossLorGenId", "intimationGenId");
                lorCopy.setIntimationGenId(newId);
                fireAboutLossLorRepo.save(lorCopy);
            }
        });
    }

    private Map<String, Object> toMap(MiscIntimationCloneResult result) {
        Map<String, Object> map = new HashMap<>();
        map.put("tempRefGenId", result.getTempRefGenId());
        map.put("tempReferenceNo", result.getTempReferenceNo());
        map.put("createdBy", result.getTempCreatedBy());
        map.put("createdDtm", result.getTempCreatedDtm());
        return map;
    }

    private Timestamp now() {
        return new Timestamp(System.currentTimeMillis());
    }
}

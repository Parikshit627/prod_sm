package com.misc.common.service;

import java.sql.Timestamp;
import java.util.List;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.misc.common.model.MiscIntimationCloneResult;
import com.misc.common.model.MiscIntimationOverrides;
import com.misc.entity.CattleIntimationDetails;
import com.misc.entity.ReferenceCattleIntimationDetails;
import com.misc.constant.CommonConstants;
import com.misc.repo.CattleIntimationDetailsRepo;
import com.misc.repo.ReferenceCattleIntimationDetailsRepo;

/**
 * Shared clone/temp-reference workflow used by module-specific replica
 * services. Module packages never touch the common intimation entity.
 */
@Service
public class MiscIntimationReplicaGateway {

    @Autowired
    private CattleIntimationDetailsRepo intimationRepo;
    @Autowired
    private ReferenceCattleIntimationDetailsRepo tempRepo;
    @Autowired
    private MiscReferenceNumberService referenceNumberService;

    @Transactional(rollbackFor = Exception.class)
    public MiscIntimationCloneResult createTempReference(Long sourceIntimationId, String productType,
                                                         String nonMotorType, String createdBy) {
        CattleIntimationDetails source = intimationRepo.findById(sourceIntimationId)
                .orElseThrow(() -> new RuntimeException("Intimation not found: " + sourceIntimationId));
        int active = tempRepo.countByParentCattleIntimationGenIdAndCurrentStatusAndProductType(
                sourceIntimationId, CommonConstants.TEMP_REFERENCE_ACTIVE, productType);

        ReferenceCattleIntimationDetails temp = new ReferenceCattleIntimationDetails();
        BeanUtils.copyProperties(source, temp,
                "cattleIntimationGenId", "referenceNo", "createdDtm", "updatedDtm",
                "createdBy", "updatedBy", "latestTempRefId", "tempRefNo");
        temp.setParentCattleIntimationGenId(sourceIntimationId);
        temp.setProductType(productType);
        temp.setNonMotorType(nonMotorType);
        temp.setTempReferenceNo(source.getReferenceNo() + "/TMP-" + (active + 1));
        temp.setCurrentStatus(CommonConstants.TEMP_REFERENCE_ACTIVE);
        temp.setCreatedBy(createdBy);
        temp.setCreatedDtm(now());
        temp.setUpdatedDtm(null);
        temp.setUpdatedBy(null);
        ReferenceCattleIntimationDetails saved = tempRepo.save(temp);

        MiscIntimationCloneResult result = new MiscIntimationCloneResult();
        result.setTempRefGenId(saved.getTempRefGenId());
        result.setTempReferenceNo(saved.getTempReferenceNo());
        result.setTempCreatedBy(saved.getCreatedBy());
        result.setTempCreatedDtm(saved.getCreatedDtm());
        return result;
    }

    public List<MiscIntimationCloneResult> listTempReferences(Long parentIntimationId, String productType) {
        return tempRepo.findByParentCattleIntimationGenIdAndProductType(parentIntimationId, productType)
                .stream().map(temp -> {
                    MiscIntimationCloneResult item = new MiscIntimationCloneResult();
                    item.setTempRefGenId(temp.getTempRefGenId());
                    item.setTempReferenceNo(temp.getTempReferenceNo());
                    item.setTempCreatedBy(temp.getCreatedBy());
                    item.setTempCreatedDtm(temp.getCreatedDtm());
                    return item;
                }).toList();
    }

    @Transactional(rollbackFor = Exception.class)
    public MiscIntimationCloneResult cloneIntimation(Long sourceIntimationId, Long tempRefGenId,
                                                     String productType, String nonMotorType,
                                                     String createdBy, MiscIntimationOverrides overrides) {
        ReferenceCattleIntimationDetails temp = tempRepo
                .findByTempRefGenIdAndParentCattleIntimationGenIdAndProductTypeAndCurrentStatus(
                        tempRefGenId, sourceIntimationId, productType, CommonConstants.TEMP_REFERENCE_ACTIVE)
                .orElseThrow(() -> new RuntimeException(
                        "Invalid, already used, or wrong-product temporary reference."));

        CattleIntimationDetails source = intimationRepo.findById(sourceIntimationId)
                .orElseThrow(() -> new RuntimeException("Source intimation not found"));
        CattleIntimationDetails clone = new CattleIntimationDetails();
        BeanUtils.copyProperties(source, clone, "cattleIntimationGenId", "referenceNo",
                "createdBy", "createdDtm", "updatedBy", "updatedDtm", "latestTempRefId");

        if (overrides != null) {
            if (overrides.getInsuredName() != null) clone.setInsuredName(overrides.getInsuredName());
            if (overrides.getInsuredAddress() != null) clone.setInsuredAddress(overrides.getInsuredAddress());
            if (overrides.getPolicyNo() != null) clone.setPolicyNo(overrides.getPolicyNo());
            if (overrides.getClaimNo() != null) clone.setClaimNo(overrides.getClaimNo());
            if (overrides.getInsurerName() != null) clone.setInsurerName(overrides.getInsurerName());
            if (overrides.getAssetDetail() != null) clone.setAssetDetail(overrides.getAssetDetail());
            if (overrides.getEstimatedAmount() != null) clone.setEstimatedAmount(overrides.getEstimatedAmount());
            if (overrides.getDateLoss() != null) clone.setDateLoss(overrides.getDateLoss());
            if (overrides.getDateIntimation() != null) clone.setDateIntimation(overrides.getDateIntimation());
            if (overrides.getPlaceLoss() != null) clone.setPlaceLoss(overrides.getPlaceLoss());
            if (overrides.getSurveyor() != null) clone.setSurveyor(overrides.getSurveyor());
        }
        clone.setReferenceNo(referenceNumberService.generateReferenceNumber(
                source.getCompanyGenId(), null, createdBy));
        clone.setNonMotorType(nonMotorType);
        clone.setCompanyGenId(source.getCompanyGenId());
        clone.setCreatedBy(createdBy);
        clone.setCreatedDtm(now());
        clone.setUpdatedBy(null);
        clone.setUpdatedDtm(null);
        clone.setCurrentStatus(CommonConstants.BASIC_INITIAL_DETAILS);
        CattleIntimationDetails saved = intimationRepo.save(clone);

        temp.setCurrentStatus(CommonConstants.TEMP_REFERENCE_USED);
        temp.setUpdatedBy(createdBy);
        temp.setUpdatedDtm(now());
        tempRepo.save(temp);

        MiscIntimationCloneResult result = new MiscIntimationCloneResult();
        result.setIntimationGenId(saved.getCattleIntimationGenId());
        result.setReferenceNo(saved.getReferenceNo());
        result.setCompanyGenId(saved.getCompanyGenId());
        return result;
    }

    private Timestamp now() {
        return new Timestamp(System.currentTimeMillis());
    }
}


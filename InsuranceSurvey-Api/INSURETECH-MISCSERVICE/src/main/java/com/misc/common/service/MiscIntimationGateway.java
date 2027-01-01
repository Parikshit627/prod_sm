package com.misc.common.service;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.misc.common.model.MiscIntimationSnapshot;
import com.misc.entity.CattleIntimationDetails;
import com.misc.repo.CattleIntimationDetailsRepo;

/**
 * The only bridge between module-specific code and the shared miscellaneous
 * intimation master. Every module reads/writes the same intimation row and the
 * same current_status column; module packages never import the cattle entity.
 */
@Service
public class MiscIntimationGateway {

    @Autowired
    private CattleIntimationDetailsRepo intimationRepo;

    public Optional<MiscIntimationSnapshot> find(Long intimationGenId) {
        if (intimationGenId == null) {
            return Optional.empty();
        }
        return intimationRepo.findById(intimationGenId).map(this::toSnapshot);
    }

    public MiscIntimationSnapshot require(Long intimationGenId) {
        return find(intimationGenId)
                .orElseThrow(() -> new RuntimeException("Intimation not found: " + intimationGenId));
    }

    @Transactional(rollbackFor = Exception.class)
    public void raiseStatus(Long intimationGenId, int targetStatus) {
        if (intimationGenId == null) {
            return;
        }
        intimationRepo.findById(intimationGenId).ifPresent(intimation -> {
            Integer current = intimation.getCurrentStatus();
            if (current == null || current < targetStatus) {
                intimation.setCurrentStatus(targetStatus);
                intimationRepo.save(intimation);
            }
        });
    }
    

@Transactional(rollbackFor = Exception.class)
public void raiseFireStatus(Long intimationGenId, int targetStatus) {
    if (intimationGenId == null) {
        return;
    }

    intimationRepo.findById(intimationGenId).ifPresent(intimation -> {
        if (!"fire".equalsIgnoreCase(intimation.getNonMotorType())) {
            return;
        }

        intimation.setCurrentStatus(targetStatus);
        intimationRepo.save(intimation);
    });
}


    public String companyGenId(Long intimationGenId) {
        return find(intimationGenId).map(MiscIntimationSnapshot::getCompanyGenId).orElse(null);
    }

    private MiscIntimationSnapshot toSnapshot(CattleIntimationDetails entity) {
        MiscIntimationSnapshot snapshot = new MiscIntimationSnapshot();
        snapshot.setIntimationGenId(entity.getCattleIntimationGenId());
        snapshot.setReferenceNo(entity.getReferenceNo());
        snapshot.setCompanyGenId(entity.getCompanyGenId());
        snapshot.setClaimNo(entity.getClaimNo());
        snapshot.setInsuredName(entity.getInsuredName());
        snapshot.setInsuredAddress(entity.getInsuredAddress());
        snapshot.setPolicyNo(entity.getPolicyNo());
        snapshot.setEstimatedAmount(entity.getEstimatedAmount());
        snapshot.setAssetDetail(entity.getAssetDetail());
        snapshot.setDateOfLoss(entity.getDateLoss());
        snapshot.setDateOfIntimation(entity.getDateIntimation());
        snapshot.setDateOfSurvey(entity.getDateSurvey());
        snapshot.setInsurerName(entity.getInsurerName());
        snapshot.setDeputingAddress(entity.getDeputingAddress());
        snapshot.setSurveyor(entity.getSurveyor());
        snapshot.setPlaceOfLoss(entity.getPlaceLoss());
        snapshot.setCurrentStatus(entity.getCurrentStatus());
        snapshot.setCreatedBy(entity.getCreatedBy());
        snapshot.setNonMotorType(entity.getNonMotorType());
        return snapshot;
    }
}

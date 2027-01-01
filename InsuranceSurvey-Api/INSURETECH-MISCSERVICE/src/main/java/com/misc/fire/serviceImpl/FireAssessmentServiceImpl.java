package com.misc.fire.serviceImpl;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.misc.fire.constant.FireConstants;
import com.misc.fire.entity.FireAssessment;
import com.misc.fire.entity.FireAssessmentSheet;
import com.misc.fire.entity.FireConclusion;
import com.misc.fire.model.FireAssessmentModel;
import com.misc.fire.model.FireConclusionModel;
import com.misc.fire.report.FireNumberToWords;
import com.misc.fire.service.FireAssessmentService;
import com.misc.fire.service.FireSurveyService;
import com.misc.fire.repo.FireAssessmentRepo;
import com.misc.fire.repo.FireAssessmentSheetRepo;
import com.misc.fire.repo.FireConclusionRepo;
import com.misc.model.ResponseModel;

@Service
public class FireAssessmentServiceImpl implements FireAssessmentService {

    private static final Logger log = LoggerFactory.getLogger(FireAssessmentServiceImpl.class);

    @Autowired
    private FireAssessmentRepo assessmentRepo;
    @Autowired
    private FireAssessmentSheetRepo sheetRepo;
    @Autowired
    private FireConclusionRepo conclusionRepo;
    @Autowired
    private FireSurveyService fireSurveyService;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveAssessment(FireAssessmentModel model) {
        ResponseModel response = new ResponseModel();
        if (model == null || model.getIntimationGenId() == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("intimationGenId is required");
            return response;
        }
        try {
            fireSurveyService.requireCase(model.getIntimationGenId());
            FireAssessment entity = assessmentRepo.findByIntimationGenId(model.getIntimationGenId())
                    .orElseGet(FireAssessment::new);
            boolean isNew = entity.getFireAssessmentGenId() == null;
            BeanUtils.copyProperties(model, entity, "sheets");
            entity.setIntimationGenId(model.getIntimationGenId());
            if (entity.getReferenceNo() == null) {
                entity.setReferenceNo(fireSurveyService.requireCase(model.getIntimationGenId()).getReferenceNo());
            }

            computeTotals(entity);
            if (entity.getAmountInWords() == null || entity.getAmountInWords().isBlank()) {
                entity.setAmountInWords(FireNumberToWords.toWords(
                        entity.getNetAssessment() != null ? BigDecimal.valueOf(entity.getNetAssessment()) : null));
            }
            Timestamp now = now();
            if (isNew) {
                entity.setCreatedBy(model.getCreatedBy());
                entity.setCreatedDtm(now);
            } else {
                entity.setUpdatedBy(model.getUpdatedBy());
                entity.setUpdatedDtm(now);
            }
            FireAssessment saved = assessmentRepo.save(entity);

            if (model.getSheets() != null) {
                for (FireAssessmentModel.SheetTab tab : model.getSheets()) {
                    if (tab == null || tab.getTabName() == null || tab.getTabName().isBlank()) {
                        continue;
                    }
                    FireAssessmentSheet sheet = sheetRepo
                            .findByIntimationGenIdAndTabName(model.getIntimationGenId(), tab.getTabName())
                            .orElseGet(FireAssessmentSheet::new);
                    boolean newSheet = sheet.getFireAssessmentSheetGenId() == null;
                    sheet.setIntimationGenId(model.getIntimationGenId());
                    sheet.setReferenceNo(saved.getReferenceNo());
                    sheet.setCompanyGenId(model.getCompanyGenId());
                    sheet.setTabName(tab.getTabName());
                    sheet.setTabData(tab.getTabData());
                    if (newSheet) {
                        sheet.setCreatedBy(model.getCreatedBy());
                        sheet.setCreatedAt(now);
                    } else {
                        sheet.setUpdatedBy(model.getUpdatedBy());
                        sheet.setUpdatedAt(now);
                    }
                    sheetRepo.save(sheet);
                }
            }

            fireSurveyService.raiseStatus(model.getIntimationGenId(),
                    FireConstants.STATUS_FIRE_ASSESSMENT_SAVED);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire assessment saved successfully");
            response.setData(buildModel(saved));
        } catch (Exception e) {
            log.error("Error saving fire assessment: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
            response.setMessage("Error: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getAssessment(Long intimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            FireAssessment entity = assessmentRepo.findByIntimationGenId(intimationGenId).orElse(null);
            if (entity == null) {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No fire assessment found");
                return response;
            }
            FireAssessmentModel model = buildModel(entity);
            List<FireAssessmentModel.SheetTab> sheets = new ArrayList<>();
            for (FireAssessmentSheet sheet : sheetRepo.findByIntimationGenId(intimationGenId)) {
                FireAssessmentModel.SheetTab tab = new FireAssessmentModel.SheetTab();
                tab.setTabName(sheet.getTabName());
                tab.setTabData(sheet.getTabData());
                sheets.add(tab);
            }
            model.setSheets(sheets);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire assessment fetched successfully");
            response.setData(model);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Error: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseModel saveConclusion(FireConclusionModel model) {
        ResponseModel response = new ResponseModel();
        if (model == null || model.getIntimationGenId() == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("intimationGenId is required");
            return response;
        }
        try {
            fireSurveyService.requireCase(model.getIntimationGenId());
            FireConclusion entity = conclusionRepo.findByIntimationGenId(model.getIntimationGenId())
                    .orElseGet(FireConclusion::new);
            boolean isNew = entity.getFireConclusionGenId() == null;
            BeanUtils.copyProperties(model, entity);
            entity.setIntimationGenId(model.getIntimationGenId());
            if (entity.getReferenceNo() == null) {
                entity.setReferenceNo(fireSurveyService.requireCase(model.getIntimationGenId()).getReferenceNo());
            }
            if (entity.getAmountInWords() == null || entity.getAmountInWords().isBlank()) {
                entity.setAmountInWords(FireNumberToWords.toWords(
                        entity.getNetAssessment() != null ? BigDecimal.valueOf(entity.getNetAssessment()) : null));
            }
            Timestamp now = now();
            if (isNew) {
                entity.setCreatedBy(model.getCreatedBy());
                entity.setCreatedDtm(now);
            } else {
                entity.setUpdatedBy(model.getUpdatedBy());
                entity.setUpdatedDtm(now);
            }
            FireConclusion saved = conclusionRepo.save(entity);
            fireSurveyService.raiseStatus(model.getIntimationGenId(),
                    FireConstants.STATUS_FIRE_CONCLUSION_SAVED);
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire conclusion saved successfully");
            response.setData(saved);
        } catch (Exception e) {
            log.error("Error saving fire conclusion: {}", e.getMessage(), e);
            response.setHttpStatus(HttpStatus.EXPECTATION_FAILED);
            response.setMessage("Error: " + e.getLocalizedMessage());
        }
        return response;
    }

    @Override
    public ResponseModel getConclusion(Long intimationGenId) {
        ResponseModel response = new ResponseModel();
        try {
            FireConclusion entity = conclusionRepo.findByIntimationGenId(intimationGenId).orElse(null);
            if (entity == null) {
                response.setHttpStatus(HttpStatus.NO_CONTENT);
                response.setMessage("No fire conclusion found");
                return response;
            }
            response.setHttpStatus(HttpStatus.OK);
            response.setMessage("Fire conclusion fetched successfully");
            response.setData(entity);
        } catch (Exception e) {
            response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
            response.setMessage("Error: " + e.getLocalizedMessage());
        }
        return response;
    }

    private void computeTotals(FireAssessment entity) {
        double gross = nz(entity.getGrossLossBuilding()) + nz(entity.getGrossLossPlant())
                + nz(entity.getGrossLossStock()) + nz(entity.getGrossLossContents())
                + nz(entity.getGrossLossOthers());
        double depreciation = nz(entity.getDepreciationBuilding()) + nz(entity.getDepreciationPlant())
                + nz(entity.getDepreciationContents());
        double salvage = nz(entity.getSalvageBuilding()) + nz(entity.getSalvagePlant())
                + nz(entity.getSalvageStock()) + nz(entity.getSalvageContents());
        double netBefore = gross - depreciation - salvage;

        if (entity.getTotalGrossLoss() == null) entity.setTotalGrossLoss(gross);
        if (entity.getTotalDepreciation() == null) entity.setTotalDepreciation(depreciation);
        if (entity.getTotalSalvage() == null) entity.setTotalSalvage(salvage);
        if (entity.getNetLossBeforeDeductions() == null) entity.setNetLossBeforeDeductions(netBefore);

        if (entity.getNetAssessment() == null) {
            double additions = nz(entity.getProfessionalFees()) + nz(entity.getDebrisRemoval())
                    + nz(entity.getTemporaryRepairs()) + nz(entity.getOtherAdditions());
            double deductions = nz(entity.getPolicyExcess()) + nz(entity.getAverageClauseDeduction())
                    + nz(entity.getOtherDeductions());
            double net = nz(entity.getNetLossBeforeDeductions()) + additions - deductions;
            entity.setNetAssessment(Math.max(0d, round2(net)));
        } else {
            entity.setNetAssessment(Math.max(0d, round2(entity.getNetAssessment())));
        }
    }

    private FireAssessmentModel buildModel(FireAssessment entity) {
        FireAssessmentModel model = new FireAssessmentModel();
        BeanUtils.copyProperties(entity, model);
        return model;
    }

    private double nz(Double value) {
        return value == null ? 0d : value;
    }

    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private Timestamp now() {
        return new Timestamp(System.currentTimeMillis());
    }
}


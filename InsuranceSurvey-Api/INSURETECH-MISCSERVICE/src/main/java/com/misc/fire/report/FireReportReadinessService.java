package com.misc.fire.report;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.misc.fire.constant.FireConstants;
import com.misc.fire.entity.FireCase;
import com.misc.fire.entity.FireCaseAnswer;
import com.misc.fire.model.FireReadinessModel;
import com.misc.fire.repo.FireAssessmentRepo;
import com.misc.fire.repo.FireCaseAnswerRepo;
import com.misc.fire.repo.FireCaseRepo;
import com.misc.fire.repo.FireConclusionRepo;
import com.misc.fire.repo.FireAboutClaimRepo;
import com.misc.fire.repo.FireAboutLossRepo;
import com.misc.fire.repo.FireAboutPolicyRepo;

@Service
public class FireReportReadinessService {

    private static final List<String> MANDATORY_FIELD_SURVEY_IDS =
            List.of("PS01", "PS09", "F90");

    @Autowired
    private FireCaseRepo caseRepo;
    @Autowired
    private FireCaseAnswerRepo answerRepo;
    @Autowired
    private FireAboutClaimRepo fireAboutClaimRepo;
    @Autowired
    private FireAboutPolicyRepo fireAboutPolicyRepo;
    @Autowired
    private FireAboutLossRepo fireAboutLossRepo;
    @Autowired
    private FireAssessmentRepo assessmentRepo;
    @Autowired
    private FireConclusionRepo conclusionRepo;

    public FireReadinessModel evaluate(Long intimationGenId) {
        FireReadinessModel readiness = new FireReadinessModel();
        FireCase fireCase = caseRepo.findByIntimationGenId(intimationGenId).orElse(null);
        readiness.setCaseStatus(fireCase != null ? fireCase.getStatus() : "draft");

        boolean intimationSaved = fireCase != null;
        readiness.getSections().add(new FireReadinessModel.Section(
                "intimation", "Intimation", intimationSaved, intimationSaved ? List.of() : List.of("Fire case")));

        List<String> missingFields = new ArrayList<>();
        if (fireCase == null) {
            missingFields.addAll(MANDATORY_FIELD_SURVEY_IDS);
        } else {
            for (String id : MANDATORY_FIELD_SURVEY_IDS) {
                FireCaseAnswer answer = answerRepo.findByCaseIdAndFieldId(fireCase.getId(), id).orElse(null);
                if (answer == null || (answer.getValueText() == null && answer.getValueJson() == null)) {
                    missingFields.add(id);
                }
            }
            FireCaseAnswer buildingAffected = answerRepo
                    .findByCaseIdAndFieldId(fireCase.getId(), "F41").orElse(null);
            if (buildingAffected != null && buildingAffected.getValueText() != null
                    && "yes".equalsIgnoreCase(buildingAffected.getValueText().trim())) {
                FireCaseAnswer stability = answerRepo
                        .findByCaseIdAndFieldId(fireCase.getId(), "F46").orElse(null);
                if (stability == null || stability.getValueText() == null
                        || stability.getValueText().isBlank()) {
                    missingFields.add("F46");
                }
            }
        }
        boolean surveySaved = fireCase != null
                && Boolean.TRUE.equals(fireCase.getSubmitted())
                && missingFields.isEmpty();
        readiness.getSections().add(new FireReadinessModel.Section(
                "fieldSurvey", "Field Survey", surveySaved, missingFields));

        boolean claimSaved = fireAboutClaimRepo.findByIntimationGenId(intimationGenId).isPresent();
        readiness.getSections().add(new FireReadinessModel.Section(
                "aboutClaim", "About Claim", claimSaved, claimSaved ? List.of() : List.of("About Claim")));

        boolean policySaved = fireAboutPolicyRepo.findByIntimationGenId(intimationGenId).isPresent();
        readiness.getSections().add(new FireReadinessModel.Section(
                "aboutPolicy", "About Policy", policySaved, policySaved ? List.of() : List.of("About Policy")));

        boolean lossSaved = fireAboutLossRepo.findByIntimationGenId(intimationGenId).isPresent();
        readiness.getSections().add(new FireReadinessModel.Section(
                "aboutLoss", "About Loss", lossSaved, lossSaved ? List.of() : List.of("About Loss")));

        var assessment = assessmentRepo.findByIntimationGenId(intimationGenId).orElse(null);
        List<String> assessmentMissing = new ArrayList<>();
        if (assessment == null) {
            assessmentMissing.add("Assessment");
        } else {
            if (assessment.getNetAssessment() == null) assessmentMissing.add("netAssessment");
            if (assessment.getAmountInWords() == null || assessment.getAmountInWords().isBlank()) {
                assessmentMissing.add("amountInWords");
            }
        }
        readiness.getSections().add(new FireReadinessModel.Section(
                "assessment", "Assessment", assessmentMissing.isEmpty(), assessmentMissing));

        var conclusion = conclusionRepo.findByIntimationGenId(intimationGenId).orElse(null);
        List<String> conclusionMissing = new ArrayList<>();
        if (conclusion == null) {
            conclusionMissing.add("Conclusion");
        } else {
            if (conclusion.getCauseOfLoss() == null || conclusion.getCauseOfLoss().isBlank()) {
                conclusionMissing.add("causeOfLoss");
            }
            if (conclusion.getLiabilityOpinion() == null || conclusion.getLiabilityOpinion().isBlank()) {
                conclusionMissing.add("liabilityOpinion");
            }
        }
        readiness.getSections().add(new FireReadinessModel.Section(
                "conclusion", "Conclusion", conclusionMissing.isEmpty(), conclusionMissing));

        boolean anyContent = claimSaved || policySaved || lossSaved || assessment != null || conclusion != null;
        boolean caseFinal = fireCase != null && FireConstants.CASE_STATUS_FINAL.equalsIgnoreCase(fireCase.getStatus());
        readiness.setCanGenerateDraft(intimationSaved && anyContent);
        boolean finalReady = caseFinal || (intimationSaved && surveySaved && claimSaved && policySaved && lossSaved
                && assessmentMissing.isEmpty() && conclusionMissing.isEmpty());
        readiness.setCanGenerateFinal(finalReady);
        return readiness;
    }
}




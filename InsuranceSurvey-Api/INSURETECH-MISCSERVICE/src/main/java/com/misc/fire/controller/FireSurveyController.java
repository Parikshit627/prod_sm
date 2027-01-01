package com.misc.fire.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.JsonNode;
import com.misc.fire.model.FireAnswerUpsertModel;
import com.misc.fire.model.FireCaseModel;
import com.misc.fire.model.FireFieldSurveyModel;
import com.misc.fire.service.FireSurveyService;
import com.misc.model.ResponseModel;

@RestController
@RequestMapping("/fire")
public class FireSurveyController {

    @Autowired
    private FireSurveyService fireSurveyService;



    @PostMapping("/case")
    public ResponseModel createOrGetCase(@RequestBody FireCaseModel model) {
        return fireSurveyService.getOrCreateCase(model);
    }

    @GetMapping("/case/by-intimation/{intimationGenId}")
    public ResponseModel getCase(@PathVariable Long intimationGenId) {
        return fireSurveyService.getCaseByIntimation(intimationGenId);
    }

    @PostMapping("/case/{caseId}/submit")
    public ResponseModel submitCase(@PathVariable Long caseId,
                                    @RequestParam(required = false) String actor) {
        return fireSurveyService.submitCase(caseId, actor);
    }

    @PostMapping("/answers")
    public ResponseModel upsertAnswers(@RequestBody FireAnswerUpsertModel request) {
        return fireSurveyService.upsertAnswers(request);
    }

    @GetMapping("/answers/{caseId}")
    public ResponseModel getAnswers(@PathVariable Long caseId) {
        return fireSurveyService.getAnswers(caseId);
    }

    @GetMapping("/progress/{caseId}")
    public ResponseModel getProgress(@PathVariable Long caseId) {
        return fireSurveyService.getProgress(caseId);
    }

    @GetMapping("/activity-log/{caseId}")
    public ResponseModel getActivityLog(@PathVariable Long caseId) {
        return fireSurveyService.getActivityLog(caseId);
    }

    @PostMapping("/field-survey")
    public ResponseModel saveFieldSurvey(@RequestBody FireFieldSurveyModel model) {
        return fireSurveyService.saveFieldSurvey(model);
    }

    @GetMapping("/field-survey/{intimationGenId}")
    public ResponseModel getFieldSurvey(@PathVariable Long intimationGenId) {
        return fireSurveyService.getFieldSurvey(intimationGenId);
    }

    @PostMapping("/annexure")
    public ResponseModel saveAnnexure(@RequestParam Long intimationGenId,
                                      @RequestParam(required = false) String actor,
                                      @RequestBody JsonNode payload) {
        return fireSurveyService.saveAnnexure(intimationGenId, payload, actor);
    }

    @GetMapping("/annexure/{intimationGenId}")
    public ResponseModel getAnnexure(@PathVariable Long intimationGenId) {
        return fireSurveyService.getAnnexure(intimationGenId);
    }

    @PostMapping("/fsr")
    public ResponseModel saveFsr(@RequestParam Long intimationGenId,
                                 @RequestParam(required = false) String actor,
                                 @RequestBody JsonNode payload) {
        return fireSurveyService.saveFsr(intimationGenId, payload, actor);
    }

    @GetMapping("/fsr/{intimationGenId}")
    public ResponseModel getFsr(@PathVariable Long intimationGenId) {
        return fireSurveyService.getFsr(intimationGenId);
    }

    @PostMapping("/conclusion-ui")
    public ResponseModel saveConclusionUi(@RequestParam Long intimationGenId,
                                          @RequestParam(required = false) String actor,
                                          @RequestBody JsonNode payload) {
        return fireSurveyService.saveConclusionUi(intimationGenId, payload, actor);
    }

    @GetMapping("/conclusion-ui/{intimationGenId}")
    public ResponseModel getConclusionUi(@PathVariable Long intimationGenId) {
        return fireSurveyService.getConclusionUi(intimationGenId);
    }
}



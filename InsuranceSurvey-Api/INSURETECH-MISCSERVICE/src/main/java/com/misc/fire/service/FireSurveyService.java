package com.misc.fire.service;

import com.misc.fire.model.FireAnswerUpsertModel;
import com.misc.fire.model.FireCaseModel;
import com.misc.fire.model.FireFieldSurveyModel;
import com.misc.model.ResponseModel;

public interface FireSurveyService {

    ResponseModel getOrCreateCase(FireCaseModel model);

    ResponseModel getCaseByIntimation(Long intimationGenId);

    ResponseModel upsertAnswers(FireAnswerUpsertModel request);

    ResponseModel getProgress(Long caseId);

    ResponseModel getAnswers(Long caseId);

    ResponseModel getActivityLog(Long caseId);

    ResponseModel submitCase(Long caseId, String actor);

    ResponseModel saveFieldSurvey(FireFieldSurveyModel model);

    ResponseModel getFieldSurvey(Long intimationGenId);

    ResponseModel saveAnnexure(Long intimationGenId, com.fasterxml.jackson.databind.JsonNode payload, String actor);

    ResponseModel getAnnexure(Long intimationGenId);

    ResponseModel saveFsr(Long intimationGenId, com.fasterxml.jackson.databind.JsonNode payload, String actor);

    ResponseModel getFsr(Long intimationGenId);

    ResponseModel saveConclusionUi(Long intimationGenId, com.fasterxml.jackson.databind.JsonNode payload, String actor);

    ResponseModel getConclusionUi(Long intimationGenId);

    /** Return an existing case or create it from the intimation row. */
    com.misc.fire.entity.FireCase requireCase(Long intimationGenId);

    /** Raise current_status on the shared intimation row when it is lower than the target. */
    void raiseStatus(Long intimationGenId, int targetStatus);
}


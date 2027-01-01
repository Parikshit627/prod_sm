package com.misc.fire.service;

import com.misc.fire.model.FireAssessmentModel;
import com.misc.fire.model.FireConclusionModel;
import com.misc.model.ResponseModel;

public interface FireAssessmentService {

    ResponseModel saveAssessment(FireAssessmentModel model);

    ResponseModel getAssessment(Long intimationGenId);

    ResponseModel saveConclusion(FireConclusionModel model);

    ResponseModel getConclusion(Long intimationGenId);
}


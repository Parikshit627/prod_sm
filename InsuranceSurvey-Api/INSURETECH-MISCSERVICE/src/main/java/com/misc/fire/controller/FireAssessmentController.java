package com.misc.fire.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.misc.fire.model.FireAssessmentModel;
import com.misc.fire.model.FireConclusionModel;
import com.misc.fire.service.FireAssessmentService;
import com.misc.model.ResponseModel;

@RestController
@RequestMapping("/fire")
public class FireAssessmentController {

    @Autowired
    private FireAssessmentService fireAssessmentService;

    @PostMapping("/assessment")
    public ResponseModel saveAssessment(@RequestBody FireAssessmentModel model) {
        return fireAssessmentService.saveAssessment(model);
    }

    @GetMapping("/assessment/{intimationGenId}")
    public ResponseModel getAssessment(@PathVariable Long intimationGenId) {
        return fireAssessmentService.getAssessment(intimationGenId);
    }

    @PostMapping("/assessment-sheet")
    public ResponseModel saveAssessmentSheet(@RequestBody FireAssessmentModel model) {
        return fireAssessmentService.saveAssessment(model);
    }

    @GetMapping("/assessment-sheet/{intimationGenId}")
    public ResponseModel getAssessmentSheet(@PathVariable Long intimationGenId) {
        return fireAssessmentService.getAssessment(intimationGenId);
    }

    @PostMapping("/conclusion")
    public ResponseModel saveConclusion(@RequestBody FireConclusionModel model) {
        return fireAssessmentService.saveConclusion(model);
    }

    @GetMapping("/conclusion/{intimationGenId}")
    public ResponseModel getConclusion(@PathVariable Long intimationGenId) {
        return fireAssessmentService.getConclusion(intimationGenId);
    }
}


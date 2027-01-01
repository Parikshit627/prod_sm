package com.misc.fire.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.misc.fire.service.FirePreliminaryService;
import com.misc.fire.model.FireClaimRequest;
import com.misc.fire.model.FireLossRequest;
import com.misc.fire.model.FirePolicyRequest;
import com.misc.model.ResponseModel;

@RestController
@RequestMapping("/fire")
public class FirePreliminaryController {

    @Autowired
    private FirePreliminaryService preliminaryService;

    @PostMapping("/about-claim")
    public ResponseModel saveAboutClaim(@RequestBody FireClaimRequest request) {
        return preliminaryService.saveAboutClaim(request);
    }

    @GetMapping("/about-claim/{intimationGenId}")
    public ResponseModel getAboutClaim(@PathVariable Long intimationGenId) {
        return preliminaryService.getAboutClaim(intimationGenId);
    }

    @PostMapping("/about-policy")
    public ResponseModel saveAboutPolicy(@RequestBody FirePolicyRequest request) {
        return preliminaryService.saveAboutPolicy(request);
    }

    @GetMapping("/about-policy/template")
    public ResponseModel getPolicyTemplate() {
        return preliminaryService.getPolicyTemplate();
    }

    @GetMapping("/about-policy/{intimationGenId}")
    public ResponseModel getAboutPolicy(@PathVariable Long intimationGenId) {
        return preliminaryService.getAboutPolicy(intimationGenId);
    }

    @PostMapping("/about-loss")
    public ResponseModel saveAboutLoss(@RequestBody FireLossRequest request) {
        return preliminaryService.saveAboutLoss(request);
    }

    @GetMapping("/about-loss/template")
    public ResponseModel getAboutLossTemplate() {
        return preliminaryService.getAboutLossTemplate();
    }

    @GetMapping("/about-loss/{intimationGenId}")
    public ResponseModel getAboutLoss(@PathVariable Long intimationGenId) {
        return preliminaryService.getAboutLoss(intimationGenId);
    }
}



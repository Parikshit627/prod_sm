package com.misc.fire.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.misc.model.ResponseModel;
import com.misc.service.CattelService;

@RestController
@RequestMapping("/fire")
public class FireDashboardController {

    @Autowired
    private CattelService cattelService;

    @GetMapping("/dashboard")
    public ResponseModel dashboard(@RequestParam String userSurveyorLoginId,
                                   @RequestParam String companyRegGenId,
                                   @RequestParam String roleId,
                                   @RequestParam(defaultValue = "0") int page,
                                   @RequestParam(defaultValue = "10") int size) {
        if (userSurveyorLoginId == null || userSurveyorLoginId.isBlank()
                || companyRegGenId == null || companyRegGenId.isBlank()
                || roleId == null || roleId.isBlank()) {
            ResponseModel response = new ResponseModel();
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("userSurveyorLoginId, companyRegGenId and roleId are required");
            return response;
        }
        return cattelService.geCatteltDashboardData(userSurveyorLoginId, companyRegGenId, roleId,
                page, size, List.of("fire"));
    }
}


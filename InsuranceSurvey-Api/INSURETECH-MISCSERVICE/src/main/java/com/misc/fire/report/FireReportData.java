package com.misc.fire.report;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;
import com.misc.fire.entity.FireAboutClaim;
import com.misc.fire.entity.FireAboutLoss;
import com.misc.fire.entity.FireAboutLossLor;
import com.misc.fire.entity.FireAboutPolicy;
import com.misc.common.model.MiscIntimationSnapshot;
import com.misc.fire.entity.CompanyRegistered;
import com.misc.fire.entity.FireAssessment;
import com.misc.fire.entity.FireAssessmentSheet;
import com.misc.fire.entity.FireCase;
import com.misc.fire.entity.FireCaseAnswer;
import com.misc.fire.entity.FireConclusion;
import com.misc.fire.entity.FireFieldSurveyDetails;
import com.misc.fire.model.FireReadinessModel;
import com.misc.fire.model.FireReportRequestModel;

import lombok.Data;

@Data
public class FireReportData {

    private FireReportRequestModel request;
    private FireReadinessModel readiness;
    private FireCase fireCase;
    private MiscIntimationSnapshot intimation;
    private Map<String, Object> answers = new LinkedHashMap<>();
    private List<FireCaseAnswer> rawAnswers = new ArrayList<>();
    private FireAboutClaim aboutClaim;
    private FireAboutPolicy aboutPolicy;
    private FireAboutLoss aboutLoss;
    private List<FireAboutLossLor> lor = new ArrayList<>();
    private FireFieldSurveyDetails supplement;
    private FireAssessment assessment;
    private List<FireAssessmentSheet> assessmentSheets = new ArrayList<>();
    private FireConclusion conclusion;
    private JsonNode conclusionUi;
    private JsonNode annexure;
    private CompanyRegistered company;
    private List<String> photoDataUris = new ArrayList<>();
    private List<String> photoCaptions = new ArrayList<>();
    private String qrDataUri;
    private String signatureDataUri;
    private String logoDataUri;
    private String generatedAt;
    private String reportDate;
    private String surveyorName;
    private String surveyorLicense;
}




package com.misc.fire.service;

import com.misc.fire.model.FireReportRequestModel;
import com.misc.model.ResponseModel;

public interface FireReportService {

    ResponseModel readiness(Long intimationGenId);

    ResponseModel generate(FireReportRequestModel request);

    ResponseModel generateSection(FireReportRequestModel request);

    ResponseModel latest(Long intimationGenId);

    ResponseModel downloadLatest(Long intimationGenId);

    ResponseModel finalizeCase(Long intimationGenId, String actor);

    ResponseModel listSectionReports(Long intimationGenId);
}


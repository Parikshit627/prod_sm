package com.insuretech.survey.model;


import java.sql.Timestamp;

import com.insuretech.survey.model.CattleScheduleTabModel.ScheduleData;
import com.insuretech.survey.model.CattleScheduleTabModel.ScheduleMetadata;

import lombok.Data;

@Data
public class CattleParametersTabModel {
	private ParametersData data;
    private ParametersMetadata metaData;
    @Data
    public static class ParametersData{
    	private String parametersContent;
    	private String preValuationContent;
    	
    }
    @Data
    public static class ParametersMetadata{
    	private long cattleIntimationGenId;
    	private String createdBy;
        private String updatedBy;
        private Timestamp createdDtm;
        private Timestamp updatedDtm;

    }
	
}

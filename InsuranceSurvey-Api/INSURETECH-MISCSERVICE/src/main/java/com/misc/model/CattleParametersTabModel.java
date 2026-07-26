package com.misc.model;


import java.sql.Timestamp;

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

package com.insuretech.survey.model;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
public class CattleIncidentFullRequestModel {

    // Additional / Incident Details
    private CattleAdditionalDetailModel additionalDetails;
    
    // Livestock / Cattle Details
    private CattleLivestockDetailModel livestockCattleDetail;

    // Common Meta Data (cattleIntimationGenId, createdBy, etc.)
    @JsonProperty("metadata")
    private MetaDataModel metaData;

}

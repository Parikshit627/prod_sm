package com.misc.model;

import com.misc.entity.CattleIntimationDetails;

import lombok.Data;
@Data
public class ReplicateMarineRequestModel {

    private Long cattleIntimationGenId;
    private Long tempRefGenId;
    private String createdBy;
    
   // Edited Intimation data from UI
    private CattleIntimationDetails intimation;

}
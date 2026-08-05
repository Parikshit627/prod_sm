package com.misc.model;


import java.sql.Timestamp;

import lombok.Data;
@Data
///kishore
public class TempReplicaListItemModel {

    private Long tempRefGenId;
    private Long parentCattleIntimationGenId;
    private String tempReferenceNo;
    private String createdBy;
    private Timestamp createdDtm;

    
}
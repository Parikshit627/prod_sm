package com.insuretech.survey.model;

import lombok.Data;
import java.sql.Timestamp;
import com.fasterxml.jackson.annotation.JsonFormat;
@Data
public class CattleAdditionalDetailModel {
	

    private String financeBank;
    
    private String policyType;
    
    private String subjectMatter;
    
    private String endorsement;
    
    private String totalSumInsured;
    
    private String relevantSumInsured;
    
    private Timestamp lossRevealedDate;
    
    private String personAtLoss;
    
    private String witnessAtLoss;
    
    private String surveyLocation;
    
    private String representativeAtSurvey;
    
    private String firStatus;
    
    private String otherAuthority;
    
    private String purposeOfLivestock;
    
    private String numberOfLivestock;
    
    private MetaDataModel metaData;
	
}

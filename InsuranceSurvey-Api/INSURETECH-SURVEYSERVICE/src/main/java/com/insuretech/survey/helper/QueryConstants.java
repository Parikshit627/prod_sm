package com.insuretech.survey.helper;

public final class QueryConstants {

    private QueryConstants() {}

    public static final String MOTER_QUERY = """
            Select new com.insuretech.survey.model.AllModuleRequestResponseModel(
                u.insuranceClaimId, u.referenceNo, u.department, u.insurerName, u.deputingOfficeName,
                u.policyNo, u.asset, u.dateOfloss, u.insuredName, u.surveyor, u.branch,
                u.assignTo, u.createdBy, u.companyGenId, u.currentStatus, s.description, v.vehicleType,
                u.createdDate, u.estimateAmount, u.provisionAmount, u.deputingOfficeAddress,
                u.deputingOfficeCode,u.underwritingOfficeName, u.underwritingOfficeAddress,
                u.underwritingOfficeCode, u.insurerAbbreviation, u.surveyLocationName,u.surveyType,u.docSubmitted
            )
            from UserSurveyorBasicDetails u
            left join Status s on s.statusId=u.currentStatus
            left join VehicleDetails v on v.insurenceGenId=u.insuranceClaimId
            """;

    public static final String CATTLE_QUERY = """
    	    Select new com.insuretech.survey.model.AllModuleRequestResponseModel(
    	        u.cattleIntimationGenId,
    	        u.referenceNo,
    	        'CATTLE',
    	        u.insurerName,
    	        u.deputingOfficeName,
    	        u.deputingOffice,
    	        u.deputingAddress,
    	        u.underwritingOfficeName,
    	        u.underwritingOffice,
    	        u.underwritingAddress,
    	        u.policyNo,
    	        u.assetDetail,
    	        cast(u.dateLoss as date),
    	        u.insuredName,
    	        u.surveyor,
    	        u.branch,
    	        u.assignTo,
    	        u.createdBy,
    	        u.companyGenId,
    	        u.currentStatus,
    	        s.description,
    	        u.nonMotorType,
    	        u.createdDtm,
    	        u.insurer,
    	        null,
    	        u.workshopName,
    	        u.docSubmitted
    	    )
    	    from CattleIntimationDetails u
    	    left join Status s on s.statusId = u.currentStatus
    	    """;    
    public static final String MOTER_COUNT_QUERY = "select count(u.insuranceClaimId) from UserSurveyorBasicDetails u ";
    public static final String CATTLE_COUNT_QUERY = "select count(u.cattleIntimationGenId) from CattleIntimationDetails u ";
}
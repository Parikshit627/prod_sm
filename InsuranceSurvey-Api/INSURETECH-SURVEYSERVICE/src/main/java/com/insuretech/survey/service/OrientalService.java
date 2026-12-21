package com.insuretech.survey.service;

import com.insuretech.survey.model.ResponseModel;

public interface OrientalService {
	
	public ResponseModel encryptRequest(String plainText,String encryptedJson,String company);
	
	public ResponseModel viewClaim(String claimNo, String accessBy,String companyGenId);

public ResponseModel fetchCattleClaimDetails(
        String claimNo,
        String accessBy,
        String companyGenId
);

	
	public ResponseModel createClaimRequest(String claimNo,String accessBy,String companyGenId);
	
	public ResponseModel viewOrientalResponse(String claimNo, String accessBy,String companyGenId);
	
	public ResponseModel saveOrientalFinalSubmission(Long insurenceGenId,String accessBy,String companyGenId);
	
	
	public ResponseModel requestDocumentUploadUrl(String claimNo,byte[] fileData, String fileType, String documentType, Long insuranceGenId, String accessBy, String companyGenId);
	
	public ResponseModel uploadDocumentToOrientalS3(String s3Url, byte[] fileData, String fileExtension,String accessBy,String companyGenId,Long insuranceGenId);
    
	public ResponseModel saveOrientalClaimRequest(long insurenceGenId,String abbrivation,String insurer, String claimNo,String accessBy,String companyGenId);

}

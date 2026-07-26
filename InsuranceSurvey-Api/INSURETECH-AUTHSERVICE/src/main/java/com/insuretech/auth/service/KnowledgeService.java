package com.insuretech.auth.service;

import com.insuretech.auth.model.ResponseModel;

public interface KnowledgeService {

	ResponseModel fetchAllknowledgeContent();
	
	ResponseModel fetchContentHtmlByGenId(Long knowledgeContentPagesGenId);
}

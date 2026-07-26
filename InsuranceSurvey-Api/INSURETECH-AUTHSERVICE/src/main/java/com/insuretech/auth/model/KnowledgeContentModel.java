package com.insuretech.auth.model;

import com.insuretech.auth.entity.KnowledgeContent;
import com.insuretech.auth.entity.KnowledgeContentPages;

import lombok.Data;

@Data
public class KnowledgeContentModel {

	private KnowledgeContent knowledgeContent;
	private KnowledgeContentPages knowledgeContentPages;
	
}

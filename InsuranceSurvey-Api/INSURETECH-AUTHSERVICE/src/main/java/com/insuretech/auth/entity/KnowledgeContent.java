package com.insuretech.auth.entity;

import java.sql.Timestamp;
import java.util.List;

import org.hibernate.annotations.SQLRestriction;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "knowledge_content", schema = "insuredb")
@NamedQuery(name = "KnowledgeContent.findAll", query = "SELECT a FROM KnowledgeContent a")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class KnowledgeContent {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long knowledgeContentGenId;

	@Column(name = "content_type", nullable = false, length = 100)
	private String contentType;
	
	private String type;

	// Main Title
	@Column(name = "title", nullable = false, length = 500)
	private String title;

	// Main Title
	@Column(name = "short_title")
	private String shortTitle;

	@Column(name = "total_chapter")
	private Integer totalChapter;

	// Author Name
	@Column(name = "author_name")
	private String authorName;

	@Column(name = "author_sub")
	private String authorSub;

	@Column(name = "icon")
	private String icon;

	@Column(name = "stripe")
	private String stripe;

	// Short Preview Content
	@Column(name = "description", columnDefinition = "TEXT")
	private String description;

	@Column(name = "format")
	private String format;

	@Column(name = "pageSize")
	private String pageSize;
	
	@Column(name = "doc_uuid")
	private String docUuid;
	
	@Column(name = "password")
	private String password;

	// Active / Inactive
	@Column(name = "is_active", nullable = false)
	private Boolean isActive = true;

	// locked
	@Column(name = "is_locked", nullable = false)
	private Boolean isLocked = true;

	@Column(name = "created_by", length = 255)
	private String createdBy;

	@Column(name = "created_dtm")
	private Timestamp createdDtm;

	@Column(name = "updated_by", length = 255)
	private String updatedBy;

	@Column(name = "updated_dtm")
	private Timestamp updatedDtm;

	@OneToMany(mappedBy = "knowledgeContent", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
	@SQLRestriction("is_active = true")
	private List<KnowledgeContentPages> knowledgeContentPages;

}
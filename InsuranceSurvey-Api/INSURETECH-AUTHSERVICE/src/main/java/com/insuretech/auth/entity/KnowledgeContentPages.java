package com.insuretech.auth.entity;

import java.sql.Timestamp;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "knowledge_content_pages", schema = "insuredb")
@NamedQuery(name = "KnowledgeContentPages.findAll", query = "SELECT a FROM KnowledgeContentPages a")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class KnowledgeContentPages {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long knowledgeContentPagesGenId;

	// Chapter / Section Name
	@Column(name = "chapter_name", length = 500)
	private String chapterName;

	// chapter Number
	@Column(name = "chapter_type")
	private String chapterType;

	// chapter Number
	@Column(name = "chapter_number")
	private String chapterNumber;

	// Page Number / Slide Number
	@Column(name = "page_number")
	private Integer pageNumber;

	// Full HTML Content
	@JsonIgnore
	@Column(name = "content_html", columnDefinition = "TEXT")
	private String contentHtml;

	// Display Sequence
	@Column(name = "display_order")
	private Integer displayOrder;

	@Column(name = "icon")
	private String icon;

	@Column(name = "stripe")
	private String stripe;

	@Column(name = "status")
	private String status;

	@Column(name = "intro")
	private String intro;

	// Active / Inactive
	@Column(name = "is_active", nullable = false)
	private Boolean isActive = true;

	// Audit Fields
	@Column(name = "created_by", length = 255)
	private String createdBy;

	@Column(name = "created_dtm")
	private Timestamp createdDtm;

	@Column(name = "updated_by", length = 255)
	private String updatedBy;

	@Column(name = "updated_dtm")
	private Timestamp updatedDtm;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "knowledge_content_gen_id")
	@JsonIgnore
	private KnowledgeContent knowledgeContent;
}

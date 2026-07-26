package com.insuretech.survey.entity;

import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name="cattle_about_loss",schema="cattledb")
@NamedQuery(name = "AboutLoss.findAll", query = "SELECT a FROM AboutLoss a")
public class AboutLoss 
{
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long aboutLossGenId;
	@Column(name = "cattle_intimation_gen_id")
    private Long cattleIntimationGenId;
	@Column(name = "report_id")
    private String reportId;
	@Column(name = "report_type")
    private String reportType;
	@Column(name = "page_section")
    private String pageSection;

    @Column(name="initial_information_html",columnDefinition = "TEXT")
    private String initialInformationHTML;

    @Column(name="asset_description_html",columnDefinition = "TEXT")
    private String assetDescriptionHTML;
    @Column(name = "form_version")
    private String formVersion;
    @Column(name = "company_gen_id")
    private String companyGenId;
    @Column(name = "created_dtm", updatable = false)
    private Timestamp createdDtm = new  Timestamp(System.currentTimeMillis());
    private Timestamp updatedDtm;

    
}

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
@Table(name="survey_links", schema = "insuredb")
@NamedQuery(name = "SurveyLinks.findAll", query = "SELECT a FROM SurveyLinks a")
public class SurveyLinks {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reference_no",unique=true)
	private String referenceNo;

    @Column(name = "survey_link" ,length = 2000)
    private String surveyLink;

    @Column(name = "photo_wizard_link",length = 2000)
    private String photoWizardLink;

}
package com.misc.fire.entity;

import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "fire_about_loss", schema = "cattledb")
public class FireAboutLoss {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "fire_about_loss_gen_id")
    private Long fireAboutLossGenId;

    @Column(name = "intimation_gen_id", nullable = false, unique = true)
    private Long intimationGenId;

    @Column(name = "company_gen_id", length = 150)
    private String companyGenId;

    @Column(name = "reference_no", length = 100)
    private String referenceNo;

    @Column(name = "report_title", length = 300)
    private String reportTitle;

    @Column(name = "initial_information_html", columnDefinition = "TEXT")
    private String initialInformationHtml;

    @Column(name = "asset_description_html", columnDefinition = "TEXT")
    private String assetDescriptionHtml;

    @Column(length = 2000)
    private String notes;

    @Column(name = "created_at")
    private Timestamp createdAt;

    @Column(name = "updated_at")
    private Timestamp updatedAt;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;
}


package com.misc.fire.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "fire_about_loss_lor", schema = "cattledb")
public class FireAboutLossLor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "fire_about_loss_lor_gen_id")
    private Long fireAboutLossLorGenId;

    @Column(name = "intimation_gen_id", nullable = false)
    private Long intimationGenId;

    @Column(name = "serial_number_left")
    private Integer serialNumberLeft;

    @Column(name = "requirement_left_html", columnDefinition = "TEXT")
    private String requirementLeftHtml;

    @Column(name = "serial_number_right")
    private Integer serialNumberRight;

    @Column(name = "requirement_right_html", columnDefinition = "TEXT")
    private String requirementRightHtml;
}


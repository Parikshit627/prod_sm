package com.insuretech.survey.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "cattle_about_loss_lor", schema = "cattledb")
public class AboutLossLor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long lorGenId;
    @Column(name = "cattle_intimation_gen_id")
    private Long cattleIntimationGenId; 

    @Column(name = "serial_number_left")
    private Integer serialNumberLeft;
    @Column(name = "requirement_left_html",columnDefinition = "TEXT")
    private String requirementLeftHTML;
    @Column(name = "serial_number_right")
    private Integer serialNumberRight;
    @Column(name = "requirement_right_html" ,columnDefinition = "TEXT")
    private String requirementRightHTML;
}
package com.misc.fire.model;

import lombok.Data;

@Data
public class FireRequestMetadata {

    private String formVersion;
    private String companyGenId;
    private Integer totalCheckboxes;
    private Long intimationGenId;
}

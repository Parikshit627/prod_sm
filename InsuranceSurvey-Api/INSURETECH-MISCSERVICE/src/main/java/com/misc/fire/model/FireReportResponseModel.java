package com.misc.fire.model;

import lombok.Data;

@Data
public class FireReportResponseModel {

    private String docUuid;
    private String docName;
    private Integer pageCount;
    private String generatedAt;
    private String mode;
    private Long documentId;
}


package com.insuretech.survey.model;

import lombok.Data;
import java.util.List;

@Data
public class OrientalDocInsertRequest {

    private List<DocumentItem> documentList;

    @Data
    public static class DocumentItem {

        private String id = "";
        private String documentType;        
        private String documentTypeDesc;
        private String identificationNumber;
        private String documentComment;
        private String documentName;
        private String documentExtension;
        private String objectKey;
    }
}
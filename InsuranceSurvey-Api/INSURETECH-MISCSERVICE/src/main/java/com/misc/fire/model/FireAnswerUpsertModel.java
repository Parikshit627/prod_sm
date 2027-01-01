package com.misc.fire.model;

import java.util.List;

import lombok.Data;

@Data
public class FireAnswerUpsertModel {

    private Long caseId;
    private Long intimationGenId;
    private String answeredVia;
    private String answeredBy;

    private String stage;
    private Boolean submitted;
    private Boolean interviewMode;
    private Boolean manualOverride;
    private Integer completionPercent;
    private String primaryPeril;
    private String secondaryPeril;
    private String policyForm;

    private List<Entry> answers;

    @Data
    public static class Entry {
        private String fieldId;
        private String label;
        private String valueText;
        private String valueJson;
        private String sectionKey;
        private Boolean checklist;
        private Boolean dynamicRow;
    }
}


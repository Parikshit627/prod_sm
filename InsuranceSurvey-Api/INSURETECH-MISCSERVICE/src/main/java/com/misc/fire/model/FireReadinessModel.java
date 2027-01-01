package com.misc.fire.model;

import java.util.ArrayList;
import java.util.List;

import lombok.Data;

@Data
public class FireReadinessModel {

    private boolean canGenerateDraft;
    private boolean canGenerateFinal;
    private List<Section> sections = new ArrayList<>();
    private String caseStatus;

    @Data
    public static class Section {
        private String key;
        private String label;
        private boolean saved;
        private List<String> missing = new ArrayList<>();

        public Section() {
        }

        public Section(String key, String label, boolean saved, List<String> missing) {
            this.key = key;
            this.label = label;
            this.saved = saved;
            this.missing = missing != null ? missing : new ArrayList<>();
        }
    }
}


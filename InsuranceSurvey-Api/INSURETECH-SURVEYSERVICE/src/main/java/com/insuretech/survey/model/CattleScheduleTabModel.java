package com.insuretech.survey.model;

import java.sql.Timestamp;
import lombok.Data;

@Data
public class CattleScheduleTabModel {

    private ScheduleData data;
    private ScheduleMetadata metaData;

    @Data
    public static class ScheduleData {
        private String scheduleRecipientAuthority;
        private String scheduleCompanyName;
        private String scheduleCompanyAddress;
        private String scheduleContent;
    }

    @Data
    public static class ScheduleMetadata {
        private long cattleIntimationGenId;

        // 👇 DB fields
        private String createdBy;
        private String updatedBy;
        private Timestamp createdDtm;
        private Timestamp updatedDtm;
    }
}

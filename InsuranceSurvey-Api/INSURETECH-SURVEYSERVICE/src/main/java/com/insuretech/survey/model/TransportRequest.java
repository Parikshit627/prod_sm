package com.insuretech.survey.model;


import lombok.Data;
import java.util.Map;

@Data
public class TransportRequest {
    private String txnId;
    private String format = "xml";
    private Map<String, String> certificateParameters;
    private ConsentArtifact consentArtifact;

    @Data
    public static class ConsentArtifact {
        private Consent consent;
        private Signature signature = new Signature();
    }

    @Data
    public static class Consent {
        private String consentId;
        private String timestamp;
        private EntityId dataConsumer = new EntityId();
        private EntityId dataProvider = new EntityId();
        private Purpose purpose = new Purpose();
        private User user;
        private EntityId data = new EntityId();
        private Permission permission = new Permission();
    }

    @Data public static class EntityId { private String id = "string"; }
    @Data public static class Purpose { private String description = "Verification for Insurance Survey"; }
    @Data public static class Signature { private String signature = "string"; }
    
    @Data
    public static class User {
        private String idType = "string";
        private String idNumber = "string";
        private String mobile;
        private String email;
    }

    @Data
    public static class Permission {
        private String access = "string";
        private DateRange dateRange = new DateRange();
        private Frequency frequency = new Frequency();
    }

    @Data public static class DateRange { private String from; private String to; }
    @Data public static class Frequency { private String unit = "string"; private int value = 0; private int repeats = 0; }
}
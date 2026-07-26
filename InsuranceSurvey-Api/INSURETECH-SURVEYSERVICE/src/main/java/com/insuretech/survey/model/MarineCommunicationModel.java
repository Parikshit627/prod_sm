package com.insuretech.survey.model;

import java.util.List;
import lombok.Data;

@Data
public class MarineCommunicationModel {

    private String reportId;
    private String reportType;
    private String pageSection;
    private CommunicationData data;
    private CommunicationMetadata metaData;

    @Data
    public static class CommunicationData {

        private String preservationContent;
        private String preservationRemark;

        private String segregationContent;
        private String segregationSteps;

        private String proximateCause;

        private String lorRemark;

        private String communicationInsurer;

        private List<LorRequirementModel> lorRequirements;
    }

    @Data
    public static class LorRequirementModel {

        private Integer id;

        private Integer serialNumberLeft;
        private String requirementLeftHTML;

        private Integer serialNumberRight;
        private String requirementRightHTML;
    }

    @Data
    public static class CommunicationMetadata {

        private String formVersion;
        private String companyGenId;
        private Long cattleIntimationGenId;
    }
}
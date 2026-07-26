package com.insuretech.survey.model;

import java.util.List;
import jakarta.persistence.Entity;
import lombok.Data;

@Data
public class AboutLossModel {
	private String reportId;
    private String reportType;
    private String pageSection;
    private LossData data;
    private LossMetadata metaData;

    @Data
    public static class LossData {
        private String initialInformationHTML;
        private String assetDescriptionHTML;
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
    public static class LossMetadata {
        private String formVersion;
        private String companyGenId;
        private Long cattleIntimationGenId;
    }
}

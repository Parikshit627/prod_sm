package com.misc.fire.constant;

public final class FireConstants {

    private FireConstants() {
    }

    public static final String FIRE_FEATURE = "10007";

    /*
     * Fire lives on the shared miscellaneous intimation master's current_status
     * column. Statuses are interpreted per module, so these values only apply to
     * cases whose non_motor_type = 'fire'. Fire-specific tables reference the
     * common row through intimation_gen_id.
     */
    public static final int STATUS_FIRE_INTIMATION_SAVED = 1;
    public static final int STATUS_FIRE_FIELD_SURVEY_SAVED = 42;
    public static final int STATUS_FIRE_FSR_SAVED = 43;
    public static final int STATUS_FIRE_PRELIMINARY_SAVED = 37;
    public static final int STATUS_FIRE_ASSESSMENT_SAVED = 39;
    public static final int STATUS_FIRE_CONCLUSION_SAVED = 7;
    public static final int STATUS_FIRE_FINAL = 8;
    public static final int STATUS_FIRE_REPORT_SAVED = 13;
    public static final int STATUS_FIRE_PHOTO_SAVED = 12;

    public static final String CASE_STATUS_DRAFT = "draft";
    public static final String CASE_STATUS_FINAL = "final";

    public static final String UPLOAD_TYPE_REPORT = "report";
    public static final String UPLOAD_TYPE_DOCUMENT = "document";
    public static final String UPLOAD_TYPE_IMAGES = "images";

    public static final String DOC_TYPE_PDF = "pdf";
    public static final String PIPELINE_VERSION = "fire-module-v1";
}

